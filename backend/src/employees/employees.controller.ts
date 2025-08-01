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
import { EmployeesService } from './employees.service';
import { CreateEmployeeDto } from './dto/create-employee.dto';
import { UpdateEmployeeDto } from './dto/update-employee.dto';
import { SearchEmployeeDto } from './dto/search-employee.dto';
import { EmployeeSearchResponseDto } from './dto/employee-search-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Employees')
@Controller('employees')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new employee' })
  @ApiBody({ type: CreateEmployeeDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Employee successfully created',
    example: {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@company.com',
      phone: '+1234567890',
      position: 'Software Engineer',
      hireDate: '2023-01-15',
      salary: 75000,
      isActive: true,
      departmentId: 1,
      department: {
        id: 1,
        name: 'Engineering',
        description: 'Software Development Department'
      },
      createdAt: '2023-01-01T00:00:00.000Z',
      updatedAt: '2023-01-01T00:00:00.000Z'
    }
  })
  @ApiResponse({ status: 409, description: 'Employee with this email already exists' })
  @ApiResponse({ status: 404, description: 'Department not found' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  create(@Body() createEmployeeDto: CreateEmployeeDto) {
    return this.employeesService.create(createEmployeeDto);
  }

  @Get('search')
  @ApiOperation({ 
    summary: 'Search employees with filters and pagination',
    description: 'Search employees by name, email, department, or position with pagination and sorting support'
  })
  @ApiResponse({ 
    status: 200,
    description: 'Employees retrieved successfully',
    type: EmployeeSearchResponseDto,
    example: {
      data: [
        {
          id: 1,
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@company.com',
          position: 'Software Engineer',
          department: {
            id: 1,
            name: 'Engineering'
          }
        }
      ],
      meta: {
        currentPage: 1,
        itemsPerPage: 10,
        totalItems: 50,
        totalPages: 5,
        hasNextPage: true,
        hasPreviousPage: false
      }
    }
  })
  search(@Query() searchDto: SearchEmployeeDto) {
    return this.employeesService.search(searchDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all employees' })
  @ApiQuery({ 
    name: 'departmentId', 
    required: false, 
    type: Number,
    description: 'Filter employees by department ID'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Employees retrieved successfully',
    example: [
      {
        id: 1,
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@company.com',
        phone: '+1234567890',
        position: 'Software Engineer',
        hireDate: '2023-01-15',
        salary: 75000,
        isActive: true,
        department: {
          id: 1,
          name: 'Engineering',
          description: 'Software Development Department'
        }
      }
    ]
  })
  findAll(@Query('departmentId') departmentId?: string) {
    if (departmentId) {
      return this.employeesService.findByDepartment(+departmentId);
    }
    return this.employeesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee by ID' })
  @ApiParam({ name: 'id', type: 'number', description: 'Employee ID' })
  @ApiResponse({ 
    status: 200, 
    description: 'Employee retrieved successfully',
    example: {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@company.com',
      phone: '+1234567890',
      position: 'Software Engineer',
      hireDate: '2023-01-15',
      salary: 75000,
      isActive: true,
      department: {
        id: 1,
        name: 'Engineering',
        description: 'Software Development Department'
      },
      attendances: []
    }
  })
  @ApiResponse({ status: 404, description: 'Employee not found' })
  findOne(@Param('id') id: string) {
    return this.employeesService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update employee' })
  @ApiParam({ name: 'id', type: 'number', description: 'Employee ID' })
  @ApiBody({ type: UpdateEmployeeDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Employee updated successfully',
    example: {
      id: 1,
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@company.com',
      phone: '+1234567890',
      position: 'Senior Software Engineer',
      hireDate: '2023-01-15',
      salary: 85000,
      isActive: true,
      departmentId: 1
    }
  })
  @ApiResponse({ status: 404, description: 'Employee not found' })
  @ApiResponse({ status: 409, description: 'Employee with this email already exists' })
  update(@Param('id') id: string, @Body() updateEmployeeDto: UpdateEmployeeDto) {
    return this.employeesService.update(+id, updateEmployeeDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete employee (soft delete)' })
  @ApiParam({ name: 'id', type: 'number', description: 'Employee ID' })
  @ApiResponse({ status: 200, description: 'Employee deleted successfully' })
  @ApiResponse({ status: 404, description: 'Employee not found' })
  remove(@Param('id') id: string) {
    return this.employeesService.remove(+id);
  }
}