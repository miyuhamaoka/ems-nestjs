import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { Employee } from '../../employees/entities/employee.entity';

export enum AttendanceStatus {
  PRESENT = 'present',
  ABSENT = 'absent',
  LATE = 'late',
  HALF_DAY = 'half_day',
}

@Entity('attendances')
@Index(['employeeId']) // Index for employee-based queries
@Index(['date']) // Index for date-based queries
@Index(['status']) // Index for status-based queries
@Index(['employeeId', 'date']) // Composite index for employee-date queries
@Index(['date', 'status']) // Composite index for date-status queries
@Index(['createdAt']) // Index for creation date queries
@Unique(['employeeId', 'date']) // Ensure one attendance record per employee per day
export class Attendance {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  employeeId: number;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'time', nullable: true })
  clockIn: string;

  @Column({ type: 'time', nullable: true })
  clockOut: string;

  @Column({
    type: 'enum',
    enum: AttendanceStatus,
    default: AttendanceStatus.PRESENT,
  })
  status: AttendanceStatus;

  @Column({ type: 'decimal', precision: 4, scale: 2, nullable: true })
  hoursWorked: number;

  @Column({ nullable: true })
  notes: string;

  @ManyToOne(() => Employee, (employee) => employee.attendances)
  @JoinColumn({ name: 'employeeId' })
  employee: Employee;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}