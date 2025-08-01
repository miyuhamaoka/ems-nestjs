import { DataSource } from 'typeorm';
import { User, UserRole } from '../../auth/entities/user.entity';
import { Department } from '../../departments/entities/department.entity';
import { Employee } from '../../employees/entities/employee.entity';
import { Attendance, AttendanceStatus } from '../../attendance/entities/attendance.entity';
import * as bcrypt from 'bcrypt';

export class DatabaseSeeder {
  constructor(private dataSource: DataSource) {}

  async seed() {
    console.log('🌱 Starting database seeding...');

    // Clear existing data
    await this.clearData();

    // Seed data
    await this.seedUsers();
    await this.seedDepartments();
    await this.seedEmployees();
    await this.seedAttendance();

    console.log('✅ Database seeding completed!');
  }

  private async clearData() {
    console.log('🧹 Clearing existing data...');
    
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    
    try {
      // Disable foreign key checks temporarily
      await queryRunner.query('SET session_replication_role = replica;');
      
      await queryRunner.query('DELETE FROM attendance');
      await queryRunner.query('DELETE FROM employee');
      await queryRunner.query('DELETE FROM department');
      await queryRunner.query('DELETE FROM "user"'); // "user" is a reserved word in PostgreSQL
      
      // Reset auto-increment sequences for PostgreSQL
      await queryRunner.query('ALTER SEQUENCE IF EXISTS attendance_id_seq RESTART WITH 1');
      await queryRunner.query('ALTER SEQUENCE IF EXISTS employee_id_seq RESTART WITH 1');
      await queryRunner.query('ALTER SEQUENCE IF EXISTS department_id_seq RESTART WITH 1');
      await queryRunner.query('ALTER SEQUENCE IF EXISTS user_id_seq RESTART WITH 1');
      
      // Re-enable foreign key checks
      await queryRunner.query('SET session_replication_role = DEFAULT;');
    } finally {
      await queryRunner.release();
    }
  }

  private async seedUsers() {
    console.log('👤 Seeding users...');
    
    const userRepository = this.dataSource.getRepository(User);
    const hashedPassword = await bcrypt.hash('password123', 10);

    const users = [
      {
        firstName: 'Admin',
        lastName: 'User',
        email: 'admin@company.com',
        password: hashedPassword,
        role: UserRole.ADMIN,
      },
      {
        firstName: 'Manager',
        lastName: 'User',
        email: 'manager@company.com',
        password: hashedPassword,
        role: UserRole.USER,
      },
      {
        firstName: 'Employee',
        lastName: 'User',
        email: 'employee1@company.com',
        password: hashedPassword,
        role: UserRole.USER,
      },
    ];

    await userRepository.save(users);
    console.log(`✅ Created ${users.length} users`);
  }

  private async seedDepartments() {
    console.log('🏢 Seeding departments...');
    
    const departmentRepository = this.dataSource.getRepository(Department);

    const departments = [
      {
        name: '開発部',
        description: 'ソフトウェア開発を担当する部署',
        location: '東京本社 3F',
      },
      {
        name: '営業部',
        description: '営業活動を担当する部署',
        location: '東京本社 2F',
      },
      {
        name: '人事部',
        description: '人事管理を担当する部署',
        location: '東京本社 1F',
      },
      {
        name: 'マーケティング部',
        description: 'マーケティング戦略を担当する部署',
        location: '東京本社 4F',
      },
    ];

    await departmentRepository.save(departments);
    console.log(`✅ Created ${departments.length} departments`);
  }

  private async seedEmployees() {
    console.log('👥 Seeding employees...');
    
    const employeeRepository = this.dataSource.getRepository(Employee);
    const departmentRepository = this.dataSource.getRepository(Department);

    const departments = await departmentRepository.find();

    const employees = [
      {
        firstName: '太郎',
        lastName: '田中',
        email: 'tanaka.taro@company.com',
        phone: '090-1234-5678',
        hireDate: new Date('2022-04-01'),
        position: 'シニアエンジニア',
        salary: 6000000,
        department: departments[0], // 開発部
      },
      {
        firstName: '花子',
        lastName: '佐藤',
        email: 'sato.hanako@company.com',
        phone: '090-2345-6789',
        hireDate: new Date('2023-01-15'),
        position: 'フロントエンドエンジニア',
        salary: 4500000,
        department: departments[0], // 開発部
      },
      {
        firstName: '次郎',
        lastName: '鈴木',
        email: 'suzuki.jiro@company.com',
        phone: '090-3456-7890',
        hireDate: new Date('2021-10-01'),
        position: '営業マネージャー',
        salary: 5500000,
        department: departments[1], // 営業部
      },
      {
        firstName: '美咲',
        lastName: '高橋',
        email: 'takahashi.misaki@company.com',
        phone: '090-4567-8901',
        hireDate: new Date('2023-03-01'),
        position: '営業担当',
        salary: 4000000,
        department: departments[1], // 営業部
      },
      {
        firstName: '健太',
        lastName: '伊藤',
        email: 'ito.kenta@company.com',
        phone: '090-5678-9012',
        hireDate: new Date('2020-06-01'),
        position: '人事マネージャー',
        salary: 5800000,
        department: departments[2], // 人事部
      },
      {
        firstName: '由美',
        lastName: '渡辺',
        email: 'watanabe.yumi@company.com',
        phone: '090-6789-0123',
        hireDate: new Date('2023-05-15'),
        position: 'マーケティングスペシャリスト',
        salary: 4800000,
        department: departments[3], // マーケティング部
      },
    ];

    await employeeRepository.save(employees);
    console.log(`✅ Created ${employees.length} employees`);
  }

  private async seedAttendance() {
    console.log('⏰ Seeding attendance records...');
    
    const attendanceRepository = this.dataSource.getRepository(Attendance);
    const employeeRepository = this.dataSource.getRepository(Employee);

    const employees = await employeeRepository.find();
    const attendanceRecords = [];

    // 過去30日分の勤怠データを生成
    for (let i = 0; i < 30; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      // 土日をスキップ
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      for (const employee of employees) {
        // 90%の確率で出勤
        if (Math.random() > 0.1) {
          const clockIn = new Date(date);
          clockIn.setHours(9 + Math.floor(Math.random() * 2), Math.floor(Math.random() * 60));

          const clockOut = new Date(clockIn);
          clockOut.setHours(clockIn.getHours() + 8 + Math.floor(Math.random() * 3), Math.floor(Math.random() * 60));

          const workHours = (clockOut.getTime() - clockIn.getTime()) / (1000 * 60 * 60);
          
          attendanceRecords.push({
            employee,
            date: new Date(date.toISOString().split('T')[0]),
            clockIn: clockIn.toTimeString().split(' ')[0],
            clockOut: clockOut.toTimeString().split(' ')[0],
            status: AttendanceStatus.PRESENT,
            hoursWorked: Math.round(workHours * 100) / 100,
            notes: i === 0 ? '今日の勤務' : null,
          });
        }
      }
    }

    await attendanceRepository.save(attendanceRecords);
    console.log(`✅ Created ${attendanceRecords.length} attendance records`);
  }
}