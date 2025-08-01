import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './entities/employee.entity';
import { Department } from '../departments/entities/department.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { SearchEmployeeDto } from './dto/search-employee.dto';
import { EmployeeSearchResponseDto, PaginationMeta } from './dto/employee-search-response.dto';
import {
  EmployeeNotFoundException,
  DepartmentNotFoundException,
  DuplicateEmailException,
} from '../common/exceptions/business.exception';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
  ) {}

  async create(createEmployeeDto: CreateEmployeeDto): Promise<Employee> {
    const { email, departmentId, ...employeeData } = createEmployeeDto;

    // Check if employee with same email already exists
    const existingEmployee = await this.employeeRepository.findOne({
      where: { email },
    });

    if (existingEmployee) {
      throw new DuplicateEmailException(email, 'employee');
    }

    // Validate department if provided
    if (departmentId) {
      const department = await this.departmentRepository.findOne({
        where: { id: departmentId, isActive: true },
      });

      if (!department) {
        throw new DepartmentNotFoundException(departmentId);
      }
    }

    const employee = this.employeeRepository.create({
      ...employeeData,
      email,
      departmentId,
      hireDate: new Date(createEmployeeDto.hireDate),
    });

    return this.employeeRepository.save(employee);
  }

  async findAll(): Promise<Employee[]> {
    return this.employeeRepository.find({
      where: { isActive: true },
      relations: ['department'],
      order: { firstName: 'ASC', lastName: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Employee> {
    const employee = await this.employeeRepository.findOne({
      where: { id, isActive: true },
      relations: ['department', 'attendances'],
    });

    if (!employee) {
      throw new EmployeeNotFoundException(id);
    }

    return employee;
  }

  async update(id: number, updateEmployeeDto: UpdateEmployeeDto): Promise<Employee> {
    const employee = await this.findOne(id);

    // Check if new email conflicts with existing employee
    if (updateEmployeeDto.email && updateEmployeeDto.email !== employee.email) {
      const existingEmployee = await this.employeeRepository.findOne({
        where: { email: updateEmployeeDto.email },
      });

      if (existingEmployee) {
        throw new DuplicateEmailException(updateEmployeeDto.email, 'employee');
      }
    }

    // Validate department if provided
    if (updateEmployeeDto.departmentId) {
      const department = await this.departmentRepository.findOne({
        where: { id: updateEmployeeDto.departmentId, isActive: true },
      });

      if (!department) {
        throw new DepartmentNotFoundException(updateEmployeeDto.departmentId);
      }
    }

    // Convert hireDate string to Date if provided
    if (updateEmployeeDto.hireDate) {
      updateEmployeeDto.hireDate = new Date(updateEmployeeDto.hireDate) as any;
    }

    Object.assign(employee, updateEmployeeDto);
    return this.employeeRepository.save(employee);
  }

  async remove(id: number): Promise<void> {
    const employee = await this.findOne(id);
    
    // Soft delete
    employee.isActive = false;
    await this.employeeRepository.save(employee);
  }

  async findByDepartment(departmentId: number): Promise<Employee[]> {
    return this.employeeRepository.find({
      where: { departmentId, isActive: true },
      relations: ['department'],
      order: { firstName: 'ASC', lastName: 'ASC' },
    });
  }

  async search(searchDto: SearchEmployeeDto): Promise<EmployeeSearchResponseDto> {
    const { search, departmentId, position, page, limit, sortBy, sortOrder } = searchDto;

    const queryBuilder = this.employeeRepository
      .createQueryBuilder('employee')
      .leftJoinAndSelect('employee.department', 'department')
      .where('employee.isActive = :isActive', { isActive: true });

    // TODO: 検索機能にバグがあります
    // 1. 部分一致検索が正しく動作しない
    // 2. ページネーションの計算が間違っている
    // 3. ソート機能が実装されていない

    // バグのある検索実装
    if (search) {
      // 完全一致検索になってしまっている（バグ）
      queryBuilder.andWhere(
        '(employee.firstName = :search OR employee.lastName = :search)',
        { search: search } // LIKE演算子と%が不足
      );
    }

    if (departmentId) {
      queryBuilder.andWhere('employee.departmentId = :departmentId', { departmentId });
    }

    // position検索が未実装

    // ソート機能が未実装（デフォルトソートのみ）
    queryBuilder.orderBy('employee.id', 'ASC');

    // ページネーションの計算が間違っている
    const totalItems = await queryBuilder.getCount();
    
    // skip計算が間違っている
    const skip = page * limit; // 正しくは (page - 1) * limit
    queryBuilder.skip(skip).take(limit);

    const employees = await queryBuilder.getMany();

    // メタデータの計算も間違っている
    const totalPages = totalItems / limit; // Math.ceilが不足
    const hasNextPage = page < totalPages;
    const hasPreviousPage = page > 1;

    const meta: PaginationMeta = {
      currentPage: page,
      itemsPerPage: limit,
      totalItems,
      totalPages,
      hasNextPage,
      hasPreviousPage,
    };

    // Convert Employee entities to EmployeeResponseDto
    const employeeResponseDtos = employees.map(employee => ({
      ...employee,
      hireDate: employee.hireDate.toISOString().split('T')[0], // Convert Date to string
    }));

    return {
      data: employeeResponseDtos,
      meta,
      message: 'Employees retrieved successfully',
    };
  }
}