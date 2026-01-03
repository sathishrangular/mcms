import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create default roles
  const roles = [
    {
      code: 'SUPER_ADMIN',
      name: 'Super Admin',
      description: 'Full system access',
      level: 100,
      isSystem: true,
    },
    {
      code: 'ORG_ADMIN',
      name: 'Organization Admin',
      description: 'Organization level access',
      level: 90,
      isSystem: true,
    },
    {
      code: 'REGIONAL_MANAGER',
      name: 'Regional Manager',
      description: 'Regional level access',
      level: 80,
      isSystem: true,
    },
    {
      code: 'AREA_MANAGER',
      name: 'Area Manager',
      description: 'Area level access',
      level: 70,
      isSystem: true,
    },
    {
      code: 'BRANCH_MANAGER',
      name: 'Branch Manager',
      description: 'Branch level access',
      level: 60,
      isSystem: true,
    },
    {
      code: 'CREDIT_OFFICER',
      name: 'Credit Officer',
      description: 'Loan processing and approval',
      level: 50,
      isSystem: true,
    },
    {
      code: 'FIELD_OFFICER',
      name: 'Field Officer',
      description: 'Field operations and collection',
      level: 40,
      isSystem: true,
    },
    {
      code: 'ACCOUNTANT',
      name: 'Accountant',
      description: 'Finance and accounting access',
      level: 45,
      isSystem: true,
    },
    {
      code: 'CASHIER',
      name: 'Cashier',
      description: 'Cash handling operations',
      level: 35,
      isSystem: true,
    },
    {
      code: 'DATA_ENTRY',
      name: 'Data Entry Operator',
      description: 'Basic data entry access',
      level: 20,
      isSystem: true,
    },
    {
      code: 'USER',
      name: 'User',
      description: 'Default user role',
      level: 10,
      isSystem: true,
    },
  ];

  for (const role of roles) {
    await prisma.role.upsert({
      where: { code: role.code },
      update: role,
      create: role,
    });
  }
  console.log('✅ Roles created');

  // Create default permissions
  const modules = [
    'dashboard',
    'users',
    'roles',
    'organizations',
    'branches',
    'customers',
    'loans',
    'collections',
    'agents',
    'tasks',
    'visits',
    'approvals',
    'reports',
    'settings',
  ];

  for (const module of modules) {
    await prisma.permission.upsert({
      where: { code: `${module}.access` },
      update: {
        name: `${module.charAt(0).toUpperCase() + module.slice(1)} Access`,
        module,
      },
      create: {
        code: `${module}.access`,
        name: `${module.charAt(0).toUpperCase() + module.slice(1)} Access`,
        module,
        description: `Access to ${module} module`,
      },
    });
  }
  console.log('✅ Permissions created');

  // Get Super Admin role
  const superAdminRole = await prisma.role.findUnique({
    where: { code: 'SUPER_ADMIN' },
  });

  if (!superAdminRole) {
    throw new Error('Super Admin role not found');
  }

  // Assign all permissions to Super Admin
  const allPermissions = await prisma.permission.findMany();
  for (const permission of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: superAdminRole.id,
          permissionId: permission.id,
        },
      },
      update: {
        canCreate: true,
        canRead: true,
        canUpdate: true,
        canDelete: true,
        canExport: true,
        canApprove: true,
      },
      create: {
        roleId: superAdminRole.id,
        permissionId: permission.id,
        canCreate: true,
        canRead: true,
        canUpdate: true,
        canDelete: true,
        canExport: true,
        canApprove: true,
      },
    });
  }
  console.log('✅ Role permissions assigned');

  // Create default organization
  const organization = await prisma.organization.upsert({
    where: { code: 'MCMS-HO' },
    update: {},
    create: {
      code: 'MCMS-HO',
      name: 'MCMS Head Office',
      email: 'admin@mcms.com',
      phone: '9876543210',
      address: 'Head Office Address',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600001',
      isActive: true,
    },
  });
  console.log('✅ Default organization created');

  // Create default branch
  const branch = await prisma.branch.upsert({
    where: { code: 'MCMS-HO-BR' },
    update: {},
    create: {
      code: 'MCMS-HO-BR',
      name: 'Head Office Branch',
      email: 'ho-branch@mcms.com',
      phone: '9876543211',
      address: 'Head Office Branch Address',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600001',
      isHeadOffice: true,
      isActive: true,
      organizationId: organization.id,
    },
  });
  console.log('✅ Default branch created');

  // Create Super Admin user
  const hashedPassword = await bcrypt.hash('Admin@123', 12);

  await prisma.user.upsert({
    where: { email: 'admin@mcms.com' },
    update: {
      password: hashedPassword,
    },
    create: {
      email: 'admin@mcms.com',
      password: hashedPassword,
      firstName: 'Super',
      lastName: 'Admin',
      displayName: 'Super Admin',
      phone: '9876543210',
      employeeCode: 'EMP001',
      status: 'ACTIVE',
      isEmailVerified: true,
      roleId: superAdminRole.id,
      organizationId: organization.id,
      branchId: branch.id,
    },
  });
  console.log('✅ Super Admin user created');

  console.log(`
========================================
  Database seeding completed!
========================================

  Default Admin Credentials:
  Email: admin@mcms.com
  Password: Admin@123

========================================
  `);
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
