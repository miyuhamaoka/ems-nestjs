import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from './entities/department.entity';
import { Employee } from '../employees/entities/employee.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
import {
  DepartmentNotFoundException,
  DuplicateDepartmentNameException,
  DepartmentHasEmployeesException,
  EmployeeNotFoundException,
} from '../common/exceptions/business.exception';

@Injectable()
export class DepartmentsService {
  constructor(
    @InjectRepository(Department)
    private departmentRepository: Repository<Department>,
    @InjectRepository(Employee)
    private employeeRepository: Repository<Employee>,
  ) {}

  async create(createDepartmentDto: CreateDepartmentDto): Promise<Department> {
    const { name, description } = createDepartmentDto;

    // TODO: 部署名の重複チェックが不完全
    // 1. 大文字小文字を区別しない重複チェックが必要
    // 2. 空白文字の処理が不適切
    
    // 不完全な重複チェック
    const existingDepartment = await this.departmentRepository.findOne({
      where: { name }, // 大文字小文字の区別やトリムが不足
    });

    // 重複チェックのロジックが不完全
    // if (existingDepartment) {
    //   throw new DuplicateDepartmentNameException(name);
    // }

    const department = this.departmentRepository.create({
      name,
      description,
    });

    return this.departmentRepository.save(department);
  }

  async findAll(): Promise<Department[]> {
    return this.departmentRepository.find({
      where: { isActive: true },
      relations: ['employees'],
      order: { name: 'ASC' },
    });
  }

  async findOne(id: number): Promise<Department> {
    const department = await this.departmentRepository.findOne({
      where: { id, isActive: true },
      relations: ['employees'],
    });

    if (!department) {
      throw new DepartmentNotFoundException(id);
    }

    return department;
  }

  async update(id: number, updateDepartmentDto: UpdateDepartmentDto): Promise<Department> {
    const department = await this.findOne(id);

    // Check if new name conflicts with existing department
    if (updateDepartmentDto.name && updateDepartmentDto.name !== department.name) {
      const existingDepartment = await this.departmentRepository.findOne({
        where: { name: updateDepartmentDto.name },
      });

      if (existingDepartment) {
        throw new DuplicateDepartmentNameException(updateDepartmentDto.name);
      }
    }

    Object.assign(department, updateDepartmentDto);
    return this.departmentRepository.save(department);
  }

  async remove(id: number): Promise<void> {
    const department = await this.findOne(id);
    
    // TODO: 部署削除時の従業員チェックが未実装
    // 1. 所属従業員の存在チェック
    // 2. 従業員がいる場合の適切なエラーハンドリング
    // 3. 従業員の部署移動処理
    
    // 従業員チェックが未実装（危険）
    // const activeEmployeeCount = department.employees?.filter(emp => emp.isActive).length || 0;
    // if (activeEmployeeCount > 0) {
    //   throw new DepartmentHasEmployeesException(id, activeEmployeeCount);
    // }
    
    // 直接削除してしまう（バグ）
    department.isActive = false;
    await this.departmentRepository.save(department);
  }

  /**
   * Get employees assigned to a specific department
   */
  async getDepartmentEmployees(departmentId: number): Promise<Employee[]> {
    const department = await this.findOne(departmentId);
    
    return this.employeeRepository.find({
      where: { departmentId, isActive: true },
      relations: ['department'],
      order: { firstName: 'ASC', lastName: 'ASC' },
    });
  }

  /**
   * Change employee's department
   */
  async changeEmployeeDepartment(employeeId: number, newDepartmentId: number): Promise<Employee> {
    // Validate employee exists
    const employee = await this.employeeRepository.findOne({
      where: { id: employeeId, isActive: true },
      relations: ['department'],
    });

    if (!employee) {
      throw new EmployeeNotFoundException(employeeId);
    }

    // Validate new department exists
    const newDepartment = await this.findOne(newDepartmentId);

    // Update employee's department
    employee.departmentId = newDepartmentId;
    employee.department = newDepartment;

    return this.employeeRepository.save(employee);
  }

  /**
   * Get department statistics including employee count and other metrics
   */
  async getDepartmentStatistics(departmentId: number): Promise<{
    department: Department;
    employeeCount: number;
    activeEmployeeCount: number;
    averageSalary: number;
    totalSalary: number;
    positions: { position: string; count: number }[];
  }> {
    const department = await this.findOne(departmentId);
    
    const employees = await this.employeeRepository.find({
      where: { departmentId },
      relations: ['department'],
    });

    const activeEmployees = employees.filter(emp => emp.isActive);
    const employeeCount = employees.length;
    const activeEmployeeCount = activeEmployees.length;

    // Calculate salary statistics
    const salaries = activeEmployees
      .filter(emp => emp.salary !== null && emp.salary !== undefined)
      .map(emp => Number(emp.salary));
    
    const totalSalary = salaries.reduce((sum, salary) => sum + salary, 0);
    const averageSalary = salaries.length > 0 ? totalSalary / salaries.length : 0;

    // Calculate position distribution
    const positionMap = new Map<string, number>();
    activeEmployees.forEach(emp => {
      const position = emp.position;
      positionMap.set(position, (positionMap.get(position) || 0) + 1);
    });

    const positions = Array.from(positionMap.entries()).map(([position, count]) => ({
      position,
      count,
    }));

    return {
      department,
      employeeCount,
      activeEmployeeCount,
      averageSalary: Math.round(averageSalary * 100) / 100, // Round to 2 decimal places
      totalSalary,
      positions,
    };
  }

  /**
   * Get all departments with employee counts
   */
  async findAllWithEmployeeCounts(): Promise<(Department & { employeeCount: number })[]> {
    const departments = await this.departmentRepository
      .createQueryBuilder('department')
      .leftJoinAndSelect('department.employees', 'employee', 'employee.isActive = :isActive', { isActive: true })
      .where('department.isActive = :isActive', { isActive: true })
      .orderBy('department.name', 'ASC')
      .getMany();

    return departments.map(department => ({
      ...department,
      employeeCount: department.employees?.length || 0,
    }));
  }

  /**
   * Validate department exists and is active
   */
  async validateDepartmentExists(departmentId: number): Promise<Department> {
    const department = await this.departmentRepository.findOne({
      where: { id: departmentId, isActive: true },
    });

    if (!department) {
      throw new DepartmentNotFoundException(departmentId);
    }

    return department;
  }
}