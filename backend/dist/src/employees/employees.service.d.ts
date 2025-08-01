import { Repository } from 'typeorm';
import { Employee } from './entities/employee.entity';
import { Department } from '../departments/entities/department.entity';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { SearchEmployeeDto } from './dto/search-employee.dto';
import { EmployeeSearchResponseDto } from './dto/employee-search-response.dto';
export declare class EmployeesService {
    private employeeRepository;
    private departmentRepository;
    constructor(employeeRepository: Repository<Employee>, departmentRepository: Repository<Department>);
    create(createEmployeeDto: CreateEmployeeDto): Promise<Employee>;
    findAll(): Promise<Employee[]>;
    findOne(id: number): Promise<Employee>;
    update(id: number, updateEmployeeDto: UpdateEmployeeDto): Promise<Employee>;
    remove(id: number): Promise<void>;
    findByDepartment(departmentId: number): Promise<Employee[]>;
    search(searchDto: SearchEmployeeDto): Promise<EmployeeSearchResponseDto>;
}
