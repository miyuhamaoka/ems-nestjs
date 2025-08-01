"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const attendance_entity_1 = require("./entities/attendance.entity");
const employee_entity_1 = require("../employees/entities/employee.entity");
const business_exception_1 = require("../common/exceptions/business.exception");
let AttendanceService = class AttendanceService {
    constructor(attendanceRepository, employeeRepository) {
        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
    }
    async create(createAttendanceDto) {
        const { employeeId, date, clockIn, clockOut, status, notes } = createAttendanceDto;
        const employee = await this.employeeRepository.findOne({
            where: { id: employeeId, isActive: true },
        });
        if (!employee) {
            throw new business_exception_1.EmployeeNotFoundException(employeeId);
        }
        const existingAttendance = await this.attendanceRepository.findOne({
            where: {
                employeeId,
                date: new Date(date),
            },
        });
        if (existingAttendance) {
            throw new business_exception_1.AttendanceAlreadyExistsException(employeeId, date);
        }
        let hoursWorked = null;
        if (clockIn && clockOut) {
            hoursWorked = this.calculateHoursWorked(clockIn, clockOut);
        }
        const attendance = this.attendanceRepository.create({
            employeeId,
            date: new Date(date),
            clockIn,
            clockOut,
            status: status || attendance_entity_1.AttendanceStatus.PRESENT,
            hoursWorked,
            notes,
        });
        return this.attendanceRepository.save(attendance);
    }
    async findAll() {
        return this.attendanceRepository.find({
            relations: ['employee'],
            order: { date: 'DESC', createdAt: 'DESC' },
        });
    }
    async findOne(id) {
        const attendance = await this.attendanceRepository.findOne({
            where: { id },
            relations: ['employee'],
        });
        if (!attendance) {
            throw new business_exception_1.AttendanceNotFoundException(id);
        }
        return attendance;
    }
    async findByEmployee(employeeId) {
        const employee = await this.employeeRepository.findOne({
            where: { id: employeeId, isActive: true },
        });
        if (!employee) {
            throw new business_exception_1.EmployeeNotFoundException(employeeId);
        }
        return this.attendanceRepository.find({
            where: { employeeId },
            relations: ['employee'],
            order: { date: 'DESC' },
        });
    }
    async findByDateRange(startDate, endDate) {
        return this.attendanceRepository.find({
            where: {
                date: (0, typeorm_2.Between)(new Date(startDate), new Date(endDate)),
            },
            relations: ['employee'],
            order: { date: 'DESC', employeeId: 'ASC' },
        });
    }
    async update(id, updateAttendanceDto) {
        const attendance = await this.findOne(id);
        if (updateAttendanceDto.employeeId && updateAttendanceDto.employeeId !== attendance.employeeId) {
            const employee = await this.employeeRepository.findOne({
                where: { id: updateAttendanceDto.employeeId, isActive: true },
            });
            if (!employee) {
                throw new business_exception_1.EmployeeNotFoundException(updateAttendanceDto.employeeId);
            }
        }
        if (updateAttendanceDto.date) {
            updateAttendanceDto.date = new Date(updateAttendanceDto.date);
        }
        const clockIn = updateAttendanceDto.clockIn || attendance.clockIn;
        const clockOut = updateAttendanceDto.clockOut || attendance.clockOut;
        if (clockIn && clockOut) {
            updateAttendanceDto['hoursWorked'] = this.calculateHoursWorked(clockIn, clockOut);
        }
        Object.assign(attendance, updateAttendanceDto);
        return this.attendanceRepository.save(attendance);
    }
    async remove(id) {
        const attendance = await this.findOne(id);
        await this.attendanceRepository.remove(attendance);
    }
    async clockIn(clockInDto) {
        const { employeeId, notes } = clockInDto;
        const today = new Date().toISOString().split('T')[0];
        const currentTime = new Date().toTimeString().split(' ')[0].substring(0, 5);
        const existingAttendance = await this.attendanceRepository.findOne({
            where: {
                employeeId,
            },
        });
        return this.create({
            employeeId,
            date: today,
            clockIn: currentTime,
            status: attendance_entity_1.AttendanceStatus.PRESENT,
            notes,
        });
    }
    async clockOut(clockOutDto) {
        const { employeeId, notes } = clockOutDto;
        const today = new Date().toISOString().split('T')[0];
        const attendance = await this.attendanceRepository.findOne({
            where: {
                employeeId,
                date: new Date(today),
            },
        });
        const currentTime = new Date().toTimeString().split(' ')[0].substring(0, 5);
        attendance.clockOut = currentTime;
        return this.attendanceRepository.save(attendance);
    }
    async getEmployeeAttendanceStats(employeeId, startDate, endDate) {
        const employee = await this.employeeRepository.findOne({
            where: { id: employeeId, isActive: true },
        });
        if (!employee) {
            throw new business_exception_1.EmployeeNotFoundException(employeeId);
        }
        const whereConditions = { employeeId };
        if (startDate && endDate) {
            whereConditions.date = (0, typeorm_2.Between)(new Date(startDate), new Date(endDate));
        }
        else if (startDate) {
            whereConditions.date = (0, typeorm_2.Between)(new Date(startDate), new Date());
        }
        else if (endDate) {
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            whereConditions.date = (0, typeorm_2.Between)(thirtyDaysAgo, new Date(endDate));
        }
        const attendanceRecords = await this.attendanceRepository.find({
            where: whereConditions,
            order: { date: 'ASC' },
        });
        const totalDays = attendanceRecords.length;
        const presentDays = attendanceRecords.filter(a => a.status === attendance_entity_1.AttendanceStatus.PRESENT).length;
        const absentDays = attendanceRecords.filter(a => a.status === attendance_entity_1.AttendanceStatus.ABSENT).length;
        const lateDays = attendanceRecords.filter(a => a.status === attendance_entity_1.AttendanceStatus.LATE).length;
        const halfDays = attendanceRecords.filter(a => a.status === attendance_entity_1.AttendanceStatus.HALF_DAY).length;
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
    async getOverallAttendanceStats(startDate, endDate) {
        const whereConditions = {};
        if (startDate && endDate) {
            whereConditions.date = (0, typeorm_2.Between)(new Date(startDate), new Date(endDate));
        }
        const attendanceRecords = await this.attendanceRepository.find({
            where: whereConditions,
            relations: ['employee'],
        });
        const uniqueEmployeeIds = new Set(attendanceRecords.map(a => a.employeeId));
        const totalEmployees = uniqueEmployeeIds.size;
        const totalAttendanceRecords = attendanceRecords.length;
        const statusBreakdown = {
            present: attendanceRecords.filter(a => a.status === attendance_entity_1.AttendanceStatus.PRESENT).length,
            absent: attendanceRecords.filter(a => a.status === attendance_entity_1.AttendanceStatus.ABSENT).length,
            late: attendanceRecords.filter(a => a.status === attendance_entity_1.AttendanceStatus.LATE).length,
            halfDay: attendanceRecords.filter(a => a.status === attendance_entity_1.AttendanceStatus.HALF_DAY).length,
        };
        const totalHoursWorked = attendanceRecords
            .filter(a => a.hoursWorked !== null && a.hoursWorked !== undefined)
            .reduce((sum, a) => sum + Number(a.hoursWorked), 0);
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
    async getTodayAttendance(employeeId) {
        const today = new Date().toISOString().split('T')[0];
        return this.attendanceRepository.findOne({
            where: {
                employeeId,
                date: new Date(today),
            },
            relations: ['employee'],
        });
    }
    async findWithFilters(page = 1, limit = 10, employeeId, startDate, endDate, status) {
        const queryBuilder = this.attendanceRepository
            .createQueryBuilder('attendance')
            .leftJoinAndSelect('attendance.employee', 'employee')
            .orderBy('attendance.date', 'DESC')
            .addOrderBy('attendance.createdAt', 'DESC');
        if (employeeId) {
            queryBuilder.andWhere('attendance.employeeId = :employeeId', { employeeId });
        }
        if (startDate && endDate) {
            queryBuilder.andWhere('attendance.date BETWEEN :startDate AND :endDate', {
                startDate: new Date(startDate),
                endDate: new Date(endDate),
            });
        }
        else if (startDate) {
            queryBuilder.andWhere('attendance.date >= :startDate', {
                startDate: new Date(startDate),
            });
        }
        else if (endDate) {
            queryBuilder.andWhere('attendance.date <= :endDate', {
                endDate: new Date(endDate),
            });
        }
        if (status) {
            queryBuilder.andWhere('attendance.status = :status', { status });
        }
        const totalItems = await queryBuilder.getCount();
        const skip = (page - 1) * limit;
        queryBuilder.skip(skip).take(limit);
        const data = await queryBuilder.getMany();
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
    async getMonthlyReport(employeeId, year, month) {
        throw new Error('月次レポート機能は未実装です。実装してください。');
    }
    calculateHoursWorked(clockIn, clockOut) {
        const [inHour, inMinute] = clockIn.split(':').map(Number);
        const [outHour, outMinute] = clockOut.split(':').map(Number);
        const inMinutes = inHour * 60 + inMinute;
        const outMinutes = outHour * 60 + outMinute;
        const diffMinutes = outMinutes - inMinutes;
        return Math.round((diffMinutes / 60) * 100) / 100;
    }
    calculateWorkingDays(startDate, endDate) {
        let workingDays = 0;
        const currentDate = new Date(startDate);
        while (currentDate <= endDate) {
            const dayOfWeek = currentDate.getDay();
            if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                workingDays++;
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }
        return workingDays;
    }
};
exports.AttendanceService = AttendanceService;
exports.AttendanceService = AttendanceService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(attendance_entity_1.Attendance)),
    __param(1, (0, typeorm_1.InjectRepository)(employee_entity_1.Employee)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], AttendanceService);
//# sourceMappingURL=attendance.service.js.map