import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class DepartmentSummaryDto {
  @ApiProperty({ 
    example: 1,
    description: 'Department ID'
  })
  id: number;

  @ApiProperty({ 
    example: 'Engineering',
    description: 'Department name'
  })
  name: string;

  @ApiProperty({ 
    example: 'Software development department',
    description: 'Department description'
  })
  description: string;
}

export class EmployeeResponseDto {
  @ApiProperty({ 
    example: 1,
    description: 'Employee ID'
  })
  id: number;

  @ApiProperty({ 
    example: 'John',
    description: 'Employee first name'
  })
  firstName: string;

  @ApiProperty({ 
    example: 'Doe',
    description: 'Employee last name'
  })
  lastName: string;

  @ApiProperty({ 
    example: 'john.doe@company.com',
    description: 'Employee email address'
  })
  email: string;

  @ApiPropertyOptional({ 
    example: '+81-90-1234-5678',
    description: 'Employee phone number'
  })
  phone?: string;

  @ApiProperty({ 
    example: 'Software Engineer',
    description: 'Employee position'
  })
  position: string;

  @ApiProperty({ 
    example: '2023-01-15',
    description: 'Employee hire date'
  })
  hireDate: string;

  @ApiPropertyOptional({ 
    example: 75000,
    description: 'Employee salary'
  })
  salary?: number;

  @ApiProperty({ 
    example: true,
    description: 'Whether the employee is active'
  })
  isActive: boolean;

  @ApiPropertyOptional({ 
    type: DepartmentSummaryDto,
    description: 'Employee department information'
  })
  department?: DepartmentSummaryDto;

  @ApiProperty({ 
    example: '2023-01-01T00:00:00.000Z',
    description: 'Employee creation timestamp'
  })
  createdAt: Date;

  @ApiProperty({ 
    example: '2023-01-01T00:00:00.000Z',
    description: 'Employee last update timestamp'
  })
  updatedAt: Date;
}

export class CreateEmployeeResponseDto {
  @ApiProperty({ 
    example: 'Employee created successfully',
    description: 'Success message'
  })
  message: string;

  @ApiProperty({ 
    type: EmployeeResponseDto,
    description: 'Created employee data'
  })
  data: EmployeeResponseDto;
}

export class UpdateEmployeeResponseDto {
  @ApiProperty({ 
    example: 'Employee updated successfully',
    description: 'Success message'
  })
  message: string;

  @ApiProperty({ 
    type: EmployeeResponseDto,
    description: 'Updated employee data'
  })
  data: EmployeeResponseDto;
}

export class DeleteEmployeeResponseDto {
  @ApiProperty({ 
    example: 'Employee deleted successfully',
    description: 'Success message'
  })
  message: string;

  @ApiProperty({ 
    example: 1,
    description: 'Deleted employee ID'
  })
  employeeId: number;
}