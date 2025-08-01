import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class EmployeeSummaryDto {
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
    description: 'Employee email'
  })
  email: string;

  @ApiProperty({ 
    example: 'Software Engineer',
    description: 'Employee position'
  })
  position: string;
}

export class DepartmentResponseDto {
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

  @ApiPropertyOptional({ 
    example: 'Software development and engineering department',
    description: 'Department description'
  })
  description?: string;

  @ApiProperty({ 
    example: true,
    description: 'Whether the department is active'
  })
  isActive: boolean;

  @ApiProperty({ 
    example: 5,
    description: 'Number of employees in the department'
  })
  employeeCount: number;

  @ApiPropertyOptional({ 
    type: [EmployeeSummaryDto],
    description: 'List of employees in the department'
  })
  employees?: EmployeeSummaryDto[];

  @ApiProperty({ 
    example: '2023-01-01T00:00:00.000Z',
    description: 'Department creation timestamp'
  })
  createdAt: Date;

  @ApiProperty({ 
    example: '2023-01-01T00:00:00.000Z',
    description: 'Department last update timestamp'
  })
  updatedAt: Date;
}

export class CreateDepartmentResponseDto {
  @ApiProperty({ 
    example: 'Department created successfully',
    description: 'Success message'
  })
  message: string;

  @ApiProperty({ 
    type: DepartmentResponseDto,
    description: 'Created department data'
  })
  data: DepartmentResponseDto;
}

export class UpdateDepartmentResponseDto {
  @ApiProperty({ 
    example: 'Department updated successfully',
    description: 'Success message'
  })
  message: string;

  @ApiProperty({ 
    type: DepartmentResponseDto,
    description: 'Updated department data'
  })
  data: DepartmentResponseDto;
}

export class DeleteDepartmentResponseDto {
  @ApiProperty({ 
    example: 'Department deleted successfully',
    description: 'Success message'
  })
  message: string;

  @ApiProperty({ 
    example: 1,
    description: 'Deleted department ID'
  })
  departmentId: number;
}

export class DepartmentListResponseDto {
  @ApiProperty({ 
    type: [DepartmentResponseDto],
    description: 'Array of department data'
  })
  data: DepartmentResponseDto[];

  @ApiProperty({ 
    example: 'Departments retrieved successfully',
    description: 'Success message'
  })
  message: string;
}