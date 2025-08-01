import { Repository } from 'typeorm';
import { Department } from './entities/department.entity';
import { Employee } from '../employees/entities/employee.entity';
import { CreateDepartmentDto } from './dto/create-department.dto';
import { UpdateDepartmentDto } from './dto/update-department.dto';
export declare class DepartmentsService {
    private departmentRepository;
    private employeeRepository;
    constructor(departmentRepository: Repository<Department>, employeeRepository: Repository<Employee>);
    create(createDepartmentDto: CreateDepartmentDto): Promise<Department>;
    findAll(): Promise<Department[]>;
    findOne(id: number): Promise<Department>;
    update(id: number, updateDepartmentDto: UpdateDepartmentDto): Promise<Department>;
    remove(id: number): Promise<void>;
    getDepartmentEmployees(departmentId: number): Promise<Employee[]>;
    changeEmployeeDepartment(employeeId: number, newDepartmentId: number): Promise<Employee>;
    getDepartmentStatistics(departmentId: number): Promise<{
        department: Department;
        employeeCount: number;
        activeEmployeeCount: number;
        averageSalary: number;
        totalSalary: number;
        positions: {
            position: string;
            count: number;
        }[];
    }>;
    findAllWithEmployeeCounts(): Promise<(Department & {
        employeeCount: number;
    })[]>;
    validateDepartmentExists(departmentId: number): Promise<Department>;
}
