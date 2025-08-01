import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { Department } from '../../departments/entities/department.entity';
import { Attendance } from '../../attendance/entities/attendance.entity';

@Entity('employees')
@Index(['email']) // Index for email lookups (unique constraint already creates index)
@Index(['firstName', 'lastName']) // Composite index for name searches
@Index(['position']) // Index for position-based queries
@Index(['departmentId']) // Index for department-based queries
@Index(['isActive']) // Index for active employee queries
@Index(['hireDate']) // Index for hire date queries
@Index(['createdAt']) // Index for date-based queries
@Index(['firstName', 'lastName', 'email']) // Composite index for search functionality
export class Employee {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column()
  position: string;

  @Column({ type: 'date' })
  hireDate: Date;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  salary: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true })
  departmentId: number;

  @ManyToOne(() => Department, (department) => department.employees)
  @JoinColumn({ name: 'departmentId' })
  department: Department;

  @OneToMany(() => Attendance, (attendance) => attendance.employee)
  attendances: Attendance[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}