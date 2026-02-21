from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, desc
from datetime import datetime, timedelta
from typing import Optional, List
import random

from ..models.appointment import Appointment, AppointmentStatus
from ..models.patient import Patient
from ..schemas.appointment import AppointmentCreate, AppointmentUpdate, AppointmentCancelRequest


class AppointmentService:
    """Service for managing appointments"""

    @staticmethod
    def generate_reference_number() -> str:
        """Generate a unique reference number for appointment"""
        date_part = datetime.now().strftime("%Y%m%d")
        random_part = random.randint(1000, 9999)
        return f"APT-{date_part}-{random_part}"

    @staticmethod
    def create_appointment(
        db: Session, 
        appointment_data: AppointmentCreate, 
        current_user_id: int
    ) -> Appointment:
        """Create a new appointment"""
        # Verify patient exists
        patient = db.query(Patient).filter(Patient.id == appointment_data.patient_id).first()
        if not patient:
            raise ValueError(f"Patient with ID {appointment_data.patient_id} not found")
        
        # Generate unique reference number
        reference_number = AppointmentService.generate_reference_number()
        while db.query(Appointment).filter(Appointment.reference_number == reference_number).first():
            reference_number = AppointmentService.generate_reference_number()
        
        # Calculate end time
        appointment_end_time = appointment_data.appointment_date + timedelta(minutes=appointment_data.duration_minutes)
        
        # Create appointment
        db_appointment = Appointment(
            **appointment_data.model_dump(),
            reference_number=reference_number,
            appointment_end_time=appointment_end_time,
            created_by_user_id=current_user_id,
            status=AppointmentStatus.SCHEDULED
        )
        
        db.add(db_appointment)
        db.commit()
        db.refresh(db_appointment)
        return db_appointment

    @staticmethod
    def get_appointments(
        db: Session,
        page: int = 1,
        page_size: int = 20,
        status: Optional[AppointmentStatus] = None,
        patient_id: Optional[int] = None,
        country: Optional[str] = None,
        from_date: Optional[datetime] = None,
        to_date: Optional[datetime] = None,
        search: Optional[str] = None
    ) -> tuple[List[Appointment], int]:
        """Get appointments with filters and pagination"""
        query = db.query(Appointment)
        
        # Apply filters
        if status:
            query = query.filter(Appointment.status == status)
        
        if patient_id:
            query = query.filter(Appointment.patient_id == patient_id)
        
        if country:
            query = query.filter(Appointment.country == country)
        
        if from_date:
            query = query.filter(Appointment.appointment_date >= from_date)
        
        if to_date:
            query = query.filter(Appointment.appointment_date <= to_date)
        
        if search:
            search_filter = or_(
                Appointment.patient_name.ilike(f"%{search}%"),
                Appointment.reference_number.ilike(f"%{search}%"),
                Appointment.patient_phone.ilike(f"%{search}%"),
                Appointment.doctor_name.ilike(f"%{search}%")
            )
            query = query.filter(search_filter)
        
        # Get total count
        total = query.count()
        
        # Apply pagination and ordering
        appointments = query.order_by(desc(Appointment.appointment_date))\
            .offset((page - 1) * page_size)\
            .limit(page_size)\
            .all()
        
        return appointments, total

    @staticmethod
    def get_appointment_by_id(db: Session, appointment_id: int) -> Optional[Appointment]:
        """Get appointment by ID"""
        return db.query(Appointment).filter(Appointment.id == appointment_id).first()

    @staticmethod
    def get_appointment_by_reference(db: Session, reference_number: str) -> Optional[Appointment]:
        """Get appointment by reference number"""
        return db.query(Appointment).filter(Appointment.reference_number == reference_number).first()

    @staticmethod
    def update_appointment(
        db: Session,
        appointment_id: int,
        appointment_data: AppointmentUpdate
    ) -> Optional[Appointment]:
        """Update an appointment"""
        db_appointment = AppointmentService.get_appointment_by_id(db, appointment_id)
        if not db_appointment:
            return None
        
        # Update fields
        update_data = appointment_data.model_dump(exclude_unset=True)
        
        # Recalculate end time if date or duration changed
        if 'appointment_date' in update_data or 'duration_minutes' in update_data:
            appointment_date = update_data.get('appointment_date', db_appointment.appointment_date)
            duration = update_data.get('duration_minutes', db_appointment.duration_minutes)
            update_data['appointment_end_time'] = appointment_date + timedelta(minutes=duration)
        
        for key, value in update_data.items():
            setattr(db_appointment, key, value)
        
        db.commit()
        db.refresh(db_appointment)
        return db_appointment

    @staticmethod
    def cancel_appointment(
        db: Session,
        appointment_id: int,
        cancel_request: AppointmentCancelRequest
    ) -> Optional[Appointment]:
        """Cancel an appointment"""
        db_appointment = AppointmentService.get_appointment_by_id(db, appointment_id)
        if not db_appointment:
            return None
        
        db_appointment.status = AppointmentStatus.CANCELLED
        db_appointment.cancelled_at = datetime.now()
        db_appointment.cancellation_reason = cancel_request.cancellation_reason
        
        db.commit()
        db.refresh(db_appointment)
        return db_appointment

    @staticmethod
    def update_appointment_status(
        db: Session,
        appointment_id: int,
        new_status: AppointmentStatus
    ) -> Optional[Appointment]:
        """Update appointment status"""
        db_appointment = AppointmentService.get_appointment_by_id(db, appointment_id)
        if not db_appointment:
            return None
        
        db_appointment.status = new_status
        db.commit()
        db.refresh(db_appointment)
        return db_appointment

    @staticmethod
    def get_upcoming_appointments(
        db: Session,
        patient_id: Optional[int] = None,
        days: int = 7
    ) -> List[Appointment]:
        """Get upcoming appointments"""
        from_date = datetime.now()
        to_date = from_date + timedelta(days=days)
        
        query = db.query(Appointment).filter(
            and_(
                Appointment.appointment_date >= from_date,
                Appointment.appointment_date <= to_date,
                Appointment.status.in_([AppointmentStatus.SCHEDULED, AppointmentStatus.CONFIRMED])
            )
        )
        
        if patient_id:
            query = query.filter(Appointment.patient_id == patient_id)
        
        return query.order_by(Appointment.appointment_date).all()

    @staticmethod
    def delete_appointment(db: Session, appointment_id: int) -> bool:
        """Delete an appointment (hard delete)"""
        db_appointment = AppointmentService.get_appointment_by_id(db, appointment_id)
        if not db_appointment:
            return False
        
        db.delete(db_appointment)
        db.commit()
        return True
