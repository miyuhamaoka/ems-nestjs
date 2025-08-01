import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiBearerAuth, 
  ApiQuery, 
  ApiResponse,
  ApiBody,
  ApiParam 
} from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { ClockInDto } from './dto/clock-in.dto';
import { ClockOutDto } from './dto/clock-out.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Attendance')
@Controller('attendance')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post()
  @ApiOperation({ summary: 'Create attendance record' })
  @ApiBody({ type: CreateAttendanceDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Attendance record created successfully',
    example: {
      id: 1,
      employeeId: 1,
      date: '2023-01-15',
      clockIn: '09:00',
      clockOut: '17:00',
      status: 'present',
      hoursWorked: 8.0,
      notes: 'Regular work day',
      employee: {
        id: 1,
        firstName: 'John',
        lastName: 'Doe'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Employee not found' })
  @ApiResponse({ status: 409, description: 'Attendance record already exists for this date' })
  create(@Body() createAttendanceDto: CreateAttendanceDto) {
    return this.attendanceService.create(createAttendanceDto);
  }

  @Post('clock-in')
  @ApiOperation({ summary: 'Clock in employee' })
  @ApiBody({ type: ClockInDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Employee clocked in successfully',
    example: {
      id: 1,
      employeeId: 1,
      date: '2023-01-15',
      clockIn: '09:00',
      status: 'present',
      notes: 'Started work'
    }
  })
  @ApiResponse({ status: 409, description: 'Employee has already clocked in today' })
  @ApiResponse({ status: 404, description: 'Employee not found' })
  clockIn(@Body() clockInDto: ClockInDto) {
    return this.attendanceService.clockIn(clockInDto);
  }

  @Post('clock-out')
  @ApiOperation({ summary: 'Clock out employee' })
  @ApiBody({ type: ClockOutDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Employee clocked out successfully',
    example: {
      id: 1,
      employeeId: 1,
      date: '2023-01-15',
      clockIn: '09:00',
      clockOut: '17:00',
      status: 'present',
      hoursWorked: 8.0,
      notes: 'Completed work day'
    }
  })
  @ApiResponse({ status: 404, description: 'No clock-in record found for today' })
  @ApiResponse({ status: 409, description: 'Employee has already clocked out today' })
  @ApiResponse({ status: 400, description: 'Employee must clock in before clocking out' })
  clockOut(@Body() clockOutDto: ClockOutDto) {
    return this.attendanceService.clockOut(clockOutDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all attendance records' })
  @ApiQuery({ 
    name: 'startDate', 
    required: false, 
    type: String,
    description: 'Start date for filtering (YYYY-MM-DD)',
    example: '2023-01-01'
  })
  @ApiQuery({ 
    name: 'endDate', 
    required: false, 
    type: String,
    description: 'End date for filtering (YYYY-MM-DD)',
    example: '2023-01-31'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Attendance records retrieved successfully',
    example: [
      {
        id: 1,
        employeeId: 1,
        date: '2023-01-15',
        clockIn: '09:00',
        clockOut: '17:00',
        status: 'present',
        hoursWorked: 8.0,
        employee: {
          id: 1,
          firstName: 'John',
          lastName: 'Doe'
        }
      }
    ]
  })
  findAll(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    if (startDate && endDate) {
      return this.attendanceService.findByDateRange(startDate, endDate);
    }
    return this.attendanceService.findAll();
  }

  @Get('employee/:employeeId')
  @ApiOperation({ summary: 'Get attendance records by employee' })
  @ApiParam({ name: 'employeeId', type: 'number', description: 'Employee ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Employee attendance records retrieved successfully',
    example: [
      {
        id: 1,
        employeeId: 1,
        date: '2023-01-15',
        clockIn: '09:00',
        clockOut: '17:00',
        status: 'present',
        hoursWorked: 8.0
      }
    ]
  })
  @ApiResponse({ status: 404, description: 'Employee not found' })
  findByEmployee(@Param('employeeId') employeeId: string) {
    return this.attendanceService.findByEmployee(+employeeId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get attendance record by ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Attendance record ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Attendance record retrieved successfully',
    example: {
      id: 1,
      employeeId: 1,
      date: '2023-01-15',
      clockIn: '09:00',
      clockOut: '17:00',
      status: 'present',
      hoursWorked: 8.0,
      notes: 'Regular work day',
      employee: {
        id: 1,
        firstName: 'John',
        lastName: 'Doe'
      }
    }
  })
  @ApiResponse({ status: 404, description: 'Attendance record not found' })
  findOne(@Param('id') id: string) {
    return this.attendanceService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update attendance record' })
  @ApiParam({ name: 'id', type: 'number', description: 'Attendance record ID' })
  @ApiBody({ type: UpdateAttendanceDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Attendance record updated successfully',
    example: {
      id: 1,
      employeeId: 1,
      date: '2023-01-15',
      clockIn: '09:00',
      clockOut: '17:30',
      status: 'present',
      hoursWorked: 8.5,
      notes: 'Updated work hours'
    }
  })
  @ApiResponse({ status: 404, description: 'Attendance record not found' })
  update(@Param('id') id: string, @Body() updateAttendanceDto: UpdateAttendanceDto) {
    return this.attendanceService.update(+id, updateAttendanceDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete attendance record' })
  @ApiParam({ name: 'id', type: 'number', description: 'Attendance record ID' })
  @ApiResponse({ status: 200, description: 'Attendance record deleted successfully' })
  @ApiResponse({ status: 404, description: 'Attendance record not found' })
  remove(@Param('id') id: string) {
    return this.attendanceService.remove(+id);
  }
}