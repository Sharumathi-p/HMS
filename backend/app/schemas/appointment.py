from pydantic import BaseModel, EmailStr, Field, validator
from datetime import datetime
from typing import Optional
from enum import Enum


class AppointmentStatus(str, Enum):
    SCHEDULED = "Scheduled"
    CONFIRMED = "Confirmed"
    IN_PROGRESS = "In Progress"
    COMPLETED = "Completed"
    CANCELLED = "Cancelled"
    NO_SHOW = "No Show"


class AppointmentType(str, Enum):
    GENERAL_CHECKUP = "General Checkup"
    FOLLOW_UP = "Follow-up"
    CONSULTATION = "Consultation"
    EMERGENCY = "Emergency"
    VACCINATION = "Vaccination"
    DIAGNOSTIC = "Diagnostic Test"
    SURGERY = "Surgery"
    THERAPY = "Therapy"


class CountryCode(str, Enum):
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


class AppointmentBase(BaseModel):
    patient_id: int
    patient_name: str = Field(..., min_length=1, max_length=200)
    patient_phone: str = Field(..., min_length=10, max_length=20)
    patient_email: Optional[EmailStr] = None
    
    country: CountryCode = CountryCode.INDIA
    city: Optional[str] = Field(None, max_length=100)
    timezone: str = "Asia/Kolkata"
    
    appointment_type: AppointmentType
    department: Optional[str] = Field(None, max_length=100)
    doctor_name: Optional[str] = Field(None, max_length=200)
    appointment_date: datetime
    duration_minutes: int = 30
    
    priority: str = "Normal"
    reason: Optional[str] = None
    notes: Optional[str] = None
    special_requirements: Optional[str] = None
    
    is_followup: bool = False
    followup_of_appointment_id: Optional[int] = None

    @validator('priority')
    def validate_priority(cls, v):
        allowed = ['Low', 'Normal', 'High', 'Emergency']
        if v not in allowed:
            raise ValueError(f'Priority must be one of: {", ".join(allowed)}')
        return v

    @validator('appointment_date')
    def validate_appointment_date(cls, v):
        if v < datetime.now():
            raise ValueError('Appointment date cannot be in the past')
        return v


class AppointmentCreate(AppointmentBase):
    pass


class AppointmentUpdate(BaseModel):
    patient_name: Optional[str] = Field(None, min_length=1, max_length=200)
    patient_phone: Optional[str] = Field(None, min_length=10, max_length=20)
    patient_email: Optional[EmailStr] = None
    
    country: Optional[CountryCode] = None
    city: Optional[str] = Field(None, max_length=100)
    timezone: Optional[str] = None
    
    appointment_type: Optional[AppointmentType] = None
    department: Optional[str] = Field(None, max_length=100)
    doctor_name: Optional[str] = Field(None, max_length=200)
    appointment_date: Optional[datetime] = None
    duration_minutes: Optional[int] = None
    
    status: Optional[AppointmentStatus] = None
    priority: Optional[str] = None
    reason: Optional[str] = None
    notes: Optional[str] = None
    special_requirements: Optional[str] = None

    @validator('appointment_date')
    def validate_appointment_date(cls, v):
        if v and v < datetime.now():
            raise ValueError('Appointment date cannot be in the past')
        return v


class AppointmentResponse(AppointmentBase):
    id: int
    reference_number: str
    status: AppointmentStatus
    appointment_end_time: Optional[datetime]
    created_by_user_id: Optional[int]
    created_at: datetime
    updated_at: datetime
    cancelled_at: Optional[datetime]
    cancellation_reason: Optional[str]

    class Config:
        from_attributes = True


class AppointmentListResponse(BaseModel):
    appointments: list[AppointmentResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class AppointmentCancelRequest(BaseModel):
    cancellation_reason: str = Field(..., min_length=5, max_length=500)
