import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Attendance, AttendanceStatus } from './entities/attendance.entity';
import { Employee } from '../employees/entities/employee.entity';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { ClockInDto } from './dto/clock-in.dto';
import { ClockOutDto } from './dto/clock-out.dto';
import {
  EmployeeNotFoundException,
  AttendanceNotFoundException,
  AttendanceAlreadyExistsException,
  AlreadyClockedInException,
  AlreadyClockedOutException,
  ClockOutWithoutClockInException,
} from '../common/exceptions/business.exception';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private attendanceRepository: Repository<Attendance>,
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
  ) {}

  async create(createAttendanceDto: CreateAttendanceDto): Promise<Attendance> {
    const { employeeId, date, clockIn, clockOut, status, notes } = createAttendanceDto;

    // Validate employee exists
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId, isActive: true },
    });

    if (!employee) {
      throw new EmployeeNotFoundException(employeeId);
    }

    // Check if attendance record already exists for this date
    const existingAttendance = await this.attendanceRepository.findOne({
      where: {
        employeeId,
        date: new Date(date),
      },
    });

    if (existingAttendance) {
      throw new AttendanceAlreadyExistsException(employeeId, date);
    }

    // Calculate hours worked if both clock in and out are provided
    let hoursWorked = null;
    if (clockIn && clockOut) {
      hoursWorked = this.calculateHoursWorked(clockIn, clockOut);
    }

    const attendance = this.attendanceRepository.create({
      employeeId,
      date: new Date(date),
      clockIn,
      clockOut,
      status: status || AttendanceStatus.PRESENT,
      hoursWorked,
      notes,
    });

    return this.attendanceRepository.save(attendance);
  }

  async findAll(): Promise<Attendance[]> {
    return this.attendanceRepository.find({
      relations: ['employee'],
      order: { date: 'DESC', createdAt: 'DESC' },
    });
  }

  async findOne(id: number): Promise<Attendance> {
    const attendance = await this.attendanceRepository.findOne({
      where: { id },
      relations: ['employee'],
    });

    if (!attendance) {
      throw new AttendanceNotFoundException(id);
    }

    return attendance;
  }

  async findByEmployee(employeeId: number): Promise<Attendance[]> {
    // Validate employee exists
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId, isActive: true },
    });

    if (!employee) {
      throw new EmployeeNotFoundException(employeeId);
    }

    return this.attendanceRepository.find({
      where: { employeeId },
      relations: ['employee'],
      order: { date: 'DESC' },
    });
  }

  async findByDateRange(startDate: string, endDate: string): Promise<Attendance[]> {
    return this.attendanceRepository.find({
      where: {
        date: Between(new Date(startDate), new Date(endDate)),
      },
      relations: ['employee'],
      order: { date: 'DESC', employeeId: 'ASC' },
    });
  }

  async update(id: number, updateAttendanceDto: UpdateAttendanceDto): Promise<Attendance> {
    const attendance = await this.findOne(id);

    // Validate employee if changed
    if (updateAttendanceDto.employeeId && updateAttendanceDto.employeeId !== attendance.employeeId) {
      const employee = await this.employeeRepository.findOne({
        where: { id: updateAttendanceDto.employeeId, isActive: true },
      });

      if (!employee) {
        throw new EmployeeNotFoundException(updateAttendanceDto.employeeId);
      }
    }

    // Convert date string to Date if provided
    if (updateAttendanceDto.date) {
      updateAttendanceDto.date = new Date(updateAttendanceDto.date) as any;
    }

    // Recalculate hours worked if clock times are updated
    const clockIn = updateAttendanceDto.clockIn || attendance.clockIn;
    const clockOut = updateAttendanceDto.clockOut || attendance.clockOut;
    
    if (clockIn && clockOut) {
      updateAttendanceDto['hoursWorked'] = this.calculateHoursWorked(clockIn, clockOut);
    }

    Object.assign(attendance, updateAttendanceDto);
    return this.attendanceRepository.save(attendance);
  }

  async remove(id: number): Promise<void> {
    const attendance = await this.findOne(id);
    await this.attendanceRepository.remove(attendance);
  }

  async clockIn(clockInDto: ClockInDto): Promise<Attendance> {
    const { employeeId, notes } = clockInDto;
    const today = new Date().toISOString().split('T')[0];

    // TODO: 実装が必要
    // 1. 従業員の存在チェックが不足
    // 2. 重複チェックのロジックに問題がある
    // 3. エラーハンドリングが不完全

    // 仮実装（バグあり）
    const currentTime = new Date().toTimeString().split(' ')[0].substring(0, 5);

    // 重複チェックが不完全
    const existingAttendance = await this.attendanceRepository.findOne({
      where: {
        employeeId,
        // date: new Date(today), // この行がコメントアウトされているためバグ
      },
    });

    // Create new record (重複チェックが機能しない)
    return this.create({
      employeeId,
      date: today,
      clockIn: currentTime,
      status: AttendanceStatus.PRESENT,
      notes,
    });
  }

  async clockOut(clockOutDto: ClockOutDto): Promise<Attendance> {
    const { employeeId, notes } = clockOutDto;
    const today = new Date().toISOString().split('T')[0];

    // TODO: 実装が必要
    // 1. 出勤記録の存在チェック
    // 2. 既に退勤済みかのチェック
    // 3. 労働時間の計算
    // 4. 適切なエラーハンドリング

    // 仮実装（不完全）
    const attendance = await this.attendanceRepository.findOne({
      where: {
        employeeId,
        date: new Date(today),
      },
    });

    // バリデーションが不足
    const currentTime = new Date().toTimeString().split(' ')[0].substring(0, 5);
    attendance.clockOut = currentTime;
    // hoursWorked の計算が未実装
    
    return this.attendanceRepository.save(attendance);
  }

  /**
   * Get attendance statistics for an employee within a date range
   */
  async getEmployeeAttendanceStats(
    employeeId: number,
    startDate?: string,
    endDate?: string,
  ): Promise<{
    employee: Employee;
    totalDays: number;
    presentDays: number;
    absentDays: number;
    lateDays: number;
    halfDays: number;
    totalHoursWorked: number;
    averageHoursPerDay: number;
    attendanceRate: number;
  }> {
    // Validate employee exists
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId, isActive: true },
    });

    if (!employee) {
      throw new EmployeeNotFoundException(employeeId);
    }

    // Build query conditions
    const whereConditions: any = { employeeId };
    
    if (startDate && endDate) {
      whereConditions.date = Between(new Date(startDate), new Date(endDate));
    } else if (startDate) {
      whereConditions.date = Between(new Date(startDate), new Date());
    } else if (endDate) {
      // Default to last 30 days if only end date provided
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      whereConditions.date = Between(thirtyDaysAgo, new Date(endDate));
    }

    const attendanceRecords = await this.attendanceRepository.find({
      where: whereConditions,
      order: { date: 'ASC' },
    });

    // Calculate statistics
    const totalDays = attendanceRecords.length;
    const presentDays = attendanceRecords.filter(a => a.status === AttendanceStatus.PRESENT).length;
    const absentDays = attendanceRecords.filter(a => a.status === AttendanceStatus.ABSENT).length;
    const lateDays = attendanceRecords.filter(a => a.status === AttendanceStatus.LATE).length;
    const halfDays = attendanceRecords.filter(a => a.status === AttendanceStatus.HALF_DAY).length;

    const totalHoursWorked = attendanceRecords
      .filter(a => a.hoursWorked !== null && a.hoursWorked !== undefined)
      .reduce((sum, a) => sum + Number(a.hoursWorked), 0);

    const averageHoursPerDay = totalDays > 0 ? totalHoursWorked / totalDays : 0;
    const attendanceRate = totalDays > 0 ? (presentDays + halfDays * 0.5) / totalDays * 100 : 0;

    return {
      employee,
      totalDays,
      presentDays,
      absentDays,
      lateDays,
      halfDays,
      totalHoursWorked: Math.round(totalHoursWorked * 100) / 100,
      averageHoursPerDay: Math.round(averageHoursPerDay * 100) / 100,
      attendanceRate: Math.round(attendanceRate * 100) / 100,
    };
  }

  /**
   * Get overall attendance statistics for all employees within a date range
   */
  async getOverallAttendanceStats(startDate?: string, endDate?: string): Promise<{
    totalEmployees: number;
    totalAttendanceRecords: number;
    averageAttendanceRate: number;
    totalHoursWorked: number;
    statusBreakdown: {
      present: number;
      absent: number;
      late: number;
      halfDay: number;
    };
  }> {
    // Build query conditions
    const whereConditions: any = {};
    
    if (startDate && endDate) {
      whereConditions.date = Between(new Date(startDate), new Date(endDate));
    }

    const attendanceRecords = await this.attendanceRepository.find({
      where: whereConditions,
      relations: ['employee'],
    });

    // Get unique employees
    const uniqueEmployeeIds = new Set(attendanceRecords.map(a => a.employeeId));
    const totalEmployees = uniqueEmployeeIds.size;
    const totalAttendanceRecords = attendanceRecords.length;

    // Calculate status breakdown
    const statusBreakdown = {
      present: attendanceRecords.filter(a => a.status === AttendanceStatus.PRESENT).length,
      absent: attendanceRecords.filter(a => a.status === AttendanceStatus.ABSENT).length,
      late: attendanceRecords.filter(a => a.status === AttendanceStatus.LATE).length,
      halfDay: attendanceRecords.filter(a => a.status === AttendanceStatus.HALF_DAY).length,
    };

    // Calculate total hours worked
    const totalHoursWorked = attendanceRecords
      .filter(a => a.hoursWorked !== null && a.hoursWorked !== undefined)
      .reduce((sum, a) => sum + Number(a.hoursWorked), 0);

    // Calculate average attendance rate
    const presentCount = statusBreakdown.present + statusBreakdown.halfDay * 0.5;
    const averageAttendanceRate = totalAttendanceRecords > 0 ? 
      (presentCount / totalAttendanceRecords) * 100 : 0;

    return {
      totalEmployees,
      totalAttendanceRecords,
      averageAttendanceRate: Math.round(averageAttendanceRate * 100) / 100,
      totalHoursWorked: Math.round(totalHoursWorked * 100) / 100,
      statusBreakdown,
    };
  }

  /**
   * Get today's attendance status for an employee
   */
  async getTodayAttendance(employeeId: number): Promise<Attendance | null> {
    const today = new Date().toISOString().split('T')[0];
    
    return this.attendanceRepository.findOne({
      where: {
        employeeId,
        date: new Date(today),
      },
      relations: ['employee'],
    });
  }

  /**
   * Get attendance records with pagination and filtering
   */
  async findWithFilters(
    page: number = 1,
    limit: number = 10,
    employeeId?: number,
    startDate?: string,
    endDate?: string,
    status?: AttendanceStatus,
  ): Promise<{
    data: Attendance[];
    meta: {
      currentPage: number;
      itemsPerPage: number;
      totalItems: number;
      totalPages: number;
      hasNextPage: boolean;
      hasPreviousPage: boolean;
    };
  }> {
    const queryBuilder = this.attendanceRepository
      .createQueryBuilder('attendance')
      .leftJoinAndSelect('attendance.employee', 'employee')
      .orderBy('attendance.date', 'DESC')
      .addOrderBy('attendance.createdAt', 'DESC');

    // Apply filters
    if (employeeId) {
      queryBuilder.andWhere('attendance.employeeId = :employeeId', { employeeId });
    }

    if (startDate && endDate) {
      queryBuilder.andWhere('attendance.date BETWEEN :startDate AND :endDate', {
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      });
    } else if (startDate) {
      queryBuilder.andWhere('attendance.date >= :startDate', {
        startDate: new Date(startDate),
      });
    } else if (endDate) {
      queryBuilder.andWhere('attendance.date <= :endDate', {
        endDate: new Date(endDate),
      });
    }

    if (status) {
      queryBuilder.andWhere('attendance.status = :status', { status });
    }

    // Get total count for pagination
    const totalItems = await queryBuilder.getCount();

    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);

    // Execute query
    const data = await queryBuilder.getMany();

    // Calculate pagination metadata
    const totalPages = Math.ceil(totalItems / limit);
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    return {
      data,
      meta: {
        currentPage: page,
        itemsPerPage: limit,
        totalItems,
        totalPages,
        hasNextPage,
        hasPreviousPage,
      },
    };
  }

  /**
   * Generate monthly attendance report for an employee
   */
  async getMonthlyReport(employeeId: number, year: number, month: number): Promise<{
    employee: Employee;
    year: number;
    month: number;
    workingDays: number;
    attendanceRecords: Attendance[];
    summary: {
      presentDays: number;
      absentDays: number;
      lateDays: number;
      halfDays: number;
      totalHoursWorked: number;
      averageHoursPerDay: number;
      attendanceRate: number;
    };
  }> {
    // TODO: 月次レポート機能を実装してください
    // 1. 従業員の存在チェック
    // 2. 指定月の出勤データ取得
    // 3. 労働日数の計算
    // 4. 統計情報の計算
    
    throw new Error('月次レポート機能は未実装です。実装してください。');
  }

  private calculateHoursWorked(clockIn: string, clockOut: string): number {
    const [inHour, inMinute] = clockIn.split(':').map(Number);
    const [outHour, outMinute] = clockOut.split(':').map(Number);

    const inMinutes = inHour * 60 + inMinute;
    const outMinutes = outHour * 60 + outMinute;

    const diffMinutes = outMinutes - inMinutes;
    return Math.round((diffMinutes / 60) * 100) / 100; // Round to 2 decimal places
  }

  private calculateWorkingDays(startDate: Date, endDate: Date): number {
    let workingDays = 0;
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      const dayOfWeek = currentDate.getDay();
      // Exclude weekends (Saturday = 6, Sunday = 0)
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        workingDays++;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return workingDays;
  }
}