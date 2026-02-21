from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Enum, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database import Base
import enum


class AppointmentStatus(str, enum.Enum):
    SCHEDULED = "Scheduled"
    CONFIRMED = "Confirmed"
    IN_PROGRESS = "In Progress"
    COMPLETED = "Completed"
    CANCELLED = "Cancelled"
    NO_SHOW = "No Show"


class AppointmentType(str, enum.Enum):
    GENERAL_CHECKUP = "General Checkup"
    FOLLOW_UP = "Follow-up"
    CONSULTATION = "Consultation"
    EMERGENCY = "Emergency"
    VACCINATION = "Vaccination"
    DIAGNOSTIC = "Diagnostic Test"
    SURGERY = "Surgery"
    THERAPY = "Therapy"


class CountryCode(str, enum.Enum):
    INDIA = "India"
    USA = "USA"
    UK = "UK"
    CANADA = "Canada"
    AUSTRALIA = "Australia"
    UAE = "UAE"
    SINGAPORE = "Singapore"
    GERMANY = "Germany"
    FRANCE = "France"
    OTHER = "Other"


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    
    # Patient Information
    patient_id = Column(Integer, ForeignKey("patients.id"), nullable=False)
    patient_name = Column(String(200), nullable=False)
    patient_phone = Column(String(20), nullable=False)
    patient_email = Column(String(255))
    
    # Location Information for International Support
    country = Column(Enum(CountryCode), nullable=False, default=CountryCode.INDIA)
    city = Column(String(100))
    timezone = Column(String(50), default="Asia/Kolkata")  # For international scheduling
    
    # Appointment Details
    appointment_type = Column(Enum(AppointmentType), nullable=False)
    department = Column(String(100))
    doctor_name = Column(String(200))
    appointment_date = Column(DateTime, nullable=False)
    appointment_end_time = Column(DateTime)
    duration_minutes = Column(Integer, default=30)
    
    # Status and Management
    status = Column(Enum(AppointmentStatus), nullable=False, default=AppointmentStatus.SCHEDULED)
    priority = Column(String(20), default="Normal")  # Low, Normal, High, Emergency
    
    # Additional Information
    reason = Column(Text)
    notes = Column(Text)
    special_requirements = Column(Text)  # For international patients (language preference, etc.)
    
    # Reference and Tracking
    reference_number = Column(String(50), unique=True, index=True)
    is_followup = Column(Boolean, default=False)
    followup_of_appointment_id = Column(Integer, ForeignKey("appointments.id"), nullable=True)
    
    # Metadata
    created_by_user_id = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
    cancelled_at = Column(DateTime)
    cancellation_reason = Column(Text)
    
    # Relationships
    patient = relationship("Patient", back_populates="appointments")
    created_by = relationship("User")
    followup_appointment = relationship("Appointment", remote_side=[id])

    def __repr__(self):
        return f"<Appointment {self.reference_number} - {self.patient_name} on {self.appointment_date}>"
