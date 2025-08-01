import { AttendanceService } from './attendance.service';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';
import { ClockInDto } from './dto/clock-in.dto';
import { ClockOutDto } from './dto/clock-out.dto';
export declare class AttendanceController {
    private readonly attendanceService;
    constructor(attendanceService: AttendanceService);
    create(createAttendanceDto: CreateAttendanceDto): Promise<import("./entities/attendance.entity").Attendance>;
    clockIn(clockInDto: ClockInDto): Promise<import("./entities/attendance.entity").Attendance>;
    clockOut(clockOutDto: ClockOutDto): Promise<import("./entities/attendance.entity").Attendance>;
    findAll(startDate?: string, endDate?: string): Promise<import("./entities/attendance.entity").Attendance[]>;
    findByEmployee(employeeId: string): Promise<import("./entities/attendance.entity").Attendance[]>;
    findOne(id: string): Promise<import("./entities/attendance.entity").Attendance>;
    update(id: string, updateAttendanceDto: UpdateAttendanceDto): Promise<import("./entities/attendance.entity").Attendance>;
    remove(id: string): Promise<void>;
}
