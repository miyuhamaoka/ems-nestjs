import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AttendanceStatus } from '../entities/attendance.entity';

export class EmployeeAttendanceSummaryDto {
  @ApiProperty({ 
    example: 1,
    description: 'Employee ID'
  })
  id: number;

  @ApiProperty({ 
    example: 'John',
    description: 'Employee first name'
  })
  firstName: string;

  @ApiProperty({ 
    example: 'Doe',
    description: 'Employee last name'
  })
  lastName: string;

  @ApiProperty({ 
    example: 'john.doe@company.com',
    description: 'Employee email'
  })
  email: string;

  @ApiProperty({ 
    example: 'Software Engineer',
    description: 'Employee position'
  })
  position: string;
}

export class AttendanceResponseDto {
  @ApiProperty({ 
    example: 1,
    description: 'Attendance record ID'
  })
  id: number;

  @ApiProperty({ 
    type: EmployeeAttendanceSummaryDto,
    description: 'Employee information'
  })
  employee: EmployeeAttendanceSummaryDto;

  @ApiProperty({ 
    example: '2023-12-01',
    description: 'Attendance date'
  })
  date: string;

  @ApiPropertyOptional({ 
    example: '09:00',
    description: 'Clock in time'
  })
  clockIn?: string;

  @ApiPropertyOptional({ 
    example: '17:00',
    description: 'Clock out time'
  })
  clockOut?: string;

  @ApiProperty({ 
    enum: AttendanceStatus,
    example: AttendanceStatus.PRESENT,
    description: 'Attendance status'
  })
  status: AttendanceStatus;

  @ApiPropertyOptional({ 
    example: 8.0,
    description: 'Hours worked (calculated automatically)'
  })
  hoursWorked?: number;

  @ApiPropertyOptional({ 
    example: 'Late due to traffic',
    description: 'Additional notes'
  })
  notes?: string;

  @ApiProperty({ 
    example: '2023-01-01T00:00:00.000Z',
    description: 'Record creation timestamp'
  })
  createdAt: Date;

  @ApiProperty({ 
    example: '2023-01-01T00:00:00.000Z',
    description: 'Record last update timestamp'
  })
  updatedAt: Date;
}

export class ClockInResponseDto {
  @ApiProperty({ 
    example: 'Clock in successful',
    description: 'Success message'
  })
  message: string;

  @ApiProperty({ 
    type: AttendanceResponseDto,
    description: 'Attendance record data'
  })
  data: AttendanceResponseDto;
}

export class ClockOutResponseDto {
  @ApiProperty({ 
    example: 'Clock out successful',
    description: 'Success message'
  })
  message: string;

  @ApiProperty({ 
    type: AttendanceResponseDto,
    description: 'Updated attendance record data'
  })
  data: AttendanceResponseDto;
}

export class CreateAttendanceResponseDto {
  @ApiProperty({ 
    example: 'Attendance record created successfully',
    description: 'Success message'
  })
  message: string;

  @ApiProperty({ 
    type: AttendanceResponseDto,
    description: 'Created attendance record data'
  })
  data: AttendanceResponseDto;
}

export class AttendanceStatsDto {
  @ApiProperty({ 
    example: 22,
    description: 'Total working days in period'
  })
  totalWorkingDays: number;

  @ApiProperty({ 
    example: 20,
    description: 'Days present'
  })
  daysPresent: number;

  @ApiProperty({ 
    example: 2,
    description: 'Days absent'
  })
  daysAbsent: number;

  @ApiProperty({ 
    example: 3,
    description: 'Days late'
  })
  daysLate: number;

  @ApiProperty({ 
    example: 1,
    description: 'Half days'
  })
  halfDays: number;

  @ApiProperty({ 
    example: 160.5,
    description: 'Total hours worked'
  })
  totalHoursWorked: number;

  @ApiProperty({ 
    example: 8.03,
    description: 'Average hours per day'
  })
  averageHoursPerDay: number;

  @ApiProperty({ 
    example: 90.91,
    description: 'Attendance rate percentage'
  })
  attendanceRate: number;
}

export class AttendanceStatsResponseDto {
  @ApiProperty({ 
    example: 'Attendance statistics retrieved successfully',
    description: 'Success message'
  })
  message: string;

  @ApiProperty({ 
    type: AttendanceStatsDto,
    description: 'Attendance statistics data'
  })
  data: AttendanceStatsDto;

  @ApiProperty({ 
    example: '2023-12-01',
    description: 'Start date of the period'
  })
  startDate: string;

  @ApiProperty({ 
    example: '2023-12-31',
    description: 'End date of the period'
  })
  endDate: string;
}