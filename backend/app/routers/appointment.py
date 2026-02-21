from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime

from ..database import get_db
from ..dependencies import get_current_user
from ..models.user import User
from ..models.appointment import AppointmentStatus, CountryCode
from ..schemas.appointment import (
    AppointmentCreate,
    AppointmentUpdate,
    AppointmentResponse,
    AppointmentListResponse,
    AppointmentCancelRequest
)
from ..services.appointment_service import AppointmentService

router = APIRouter(prefix="/appointments", tags=["appointments"])


@router.post("/", response_model=AppointmentResponse, status_code=status.HTTP_201_CREATED)
def create_appointment(
    appointment: AppointmentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new appointment"""
    try:
        db_appointment = AppointmentService.create_appointment(
            db=db,
            appointment_data=appointment,
            current_user_id=current_user.id
        )
        return db_appointment
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create appointment: {str(e)}")


@router.get("/", response_model=AppointmentListResponse)
def get_appointments(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    status: Optional[AppointmentStatus] = Query(None, description="Filter by status"),
    patient_id: Optional[int] = Query(None, description="Filter by patient ID"),
    country: Optional[str] = Query(None, description="Filter by country"),
    from_date: Optional[datetime] = Query(None, description="Filter from date"),
    to_date: Optional[datetime] = Query(None, description="Filter to date"),
    search: Optional[str] = Query(None, description="Search by name, phone, reference, or doctor"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get all appointments with filters"""
    try:
        appointments, total = AppointmentService.get_appointments(
            db=db,
            page=page,
            page_size=page_size,
            status=status,
            patient_id=patient_id,
            country=country,
            from_date=from_date,
            to_date=to_date,
            search=search
        )
        
        total_pages = (total + page_size - 1) // page_size
        
        return AppointmentListResponse(
            appointments=appointments,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch appointments: {str(e)}")


@router.get("/upcoming", response_model=list[AppointmentResponse])
def get_upcoming_appointments(
    patient_id: Optional[int] = Query(None, description="Filter by patient ID"),
    days: int = Query(7, ge=1, le=30, description="Number of days to look ahead"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get upcoming appointments"""
    try:
        appointments = AppointmentService.get_upcoming_appointments(
            db=db,
            patient_id=patient_id,
            days=days
        )
        return appointments
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch upcoming appointments: {str(e)}")


@router.get("/{appointment_id}", response_model=AppointmentResponse)
def get_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific appointment by ID"""
    appointment = AppointmentService.get_appointment_by_id(db, appointment_id)
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointment


@router.get("/reference/{reference_number}", response_model=AppointmentResponse)
def get_appointment_by_reference(
    reference_number: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific appointment by reference number"""
    appointment = AppointmentService.get_appointment_by_reference(db, reference_number)
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return appointment


@router.put("/{appointment_id}", response_model=AppointmentResponse)
def update_appointment(
    appointment_id: int,
    appointment_update: AppointmentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update an appointment"""
    try:
        updated_appointment = AppointmentService.update_appointment(
            db=db,
            appointment_id=appointment_id,
            appointment_data=appointment_update
        )
        if not updated_appointment:
            raise HTTPException(status_code=404, detail="Appointment not found")
        return updated_appointment
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update appointment: {str(e)}")


@router.patch("/{appointment_id}/status", response_model=AppointmentResponse)
def update_appointment_status(
    appointment_id: int,
    new_status: AppointmentStatus,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update appointment status"""
    try:
        updated_appointment = AppointmentService.update_appointment_status(
            db=db,
            appointment_id=appointment_id,
            new_status=new_status
        )
        if not updated_appointment:
            raise HTTPException(status_code=404, detail="Appointment not found")
        return updated_appointment
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update status: {str(e)}")


@router.post("/{appointment_id}/cancel", response_model=AppointmentResponse)
def cancel_appointment(
    appointment_id: int,
    cancel_request: AppointmentCancelRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Cancel an appointment"""
    try:
        cancelled_appointment = AppointmentService.cancel_appointment(
            db=db,
            appointment_id=appointment_id,
            cancel_request=cancel_request
        )
        if not cancelled_appointment:
            raise HTTPException(status_code=404, detail="Appointment not found")
        return cancelled_appointment
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to cancel appointment: {str(e)}")


@router.delete("/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_appointment(
    appointment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete an appointment (super admin only)"""
    # Check if user is super admin
    if current_user.role != "super_admin":
        raise HTTPException(
            status_code=403,
            detail="Only super admins can delete appointments"
        )
    
    success = AppointmentService.delete_appointment(db, appointment_id)
    if not success:
        raise HTTPException(status_code=404, detail="Appointment not found")
    return None
