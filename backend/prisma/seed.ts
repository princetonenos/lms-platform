import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  const systemRoles = [
    { name: 'Super Admin', system_key: 'super_admin', is_system: true, permissions: JSON.stringify(['*']) },
    { name: 'Institution Admin', system_key: 'institution_admin', is_system: true, permissions: JSON.stringify(['user:read:institution', 'user:create:institution', 'user:update:institution', 'user:delete:institution', 'course:*', 'class:*', 'attendance:*', 'fee:*', 'report:*', 'setting:*']) },
    { name: 'Teacher', system_key: 'teacher', is_system: true, permissions: JSON.stringify(['course:read:assigned', 'course:write:assigned', 'grade:write:class', 'attendance:write:class', 'assignment:*']) },
    { name: 'Student', system_key: 'student', is_system: true, permissions: JSON.stringify(['course:read:enrolled', 'assignment:read:own', 'grade:read:own', 'attendance:read:own']) },
    { name: 'Parent', system_key: 'parent', is_system: true, permissions: JSON.stringify(['student:read:linked', 'grade:read:linked', 'attendance:read:linked', 'fee:read:linked']) },
    { name: 'Finance Officer', system_key: 'finance_officer', is_system: true, permissions: JSON.stringify(['fee:*', 'invoice:*', 'payment:*', 'report:finance']) },
    { name: 'Support Agent', system_key: 'support_agent', is_system: true, permissions: JSON.stringify(['ticket:*', 'user:read:institution', 'institution:read']) },
  ];

  for (const role of systemRoles) {
    const roleId = `00000000-0000-0000-0000-${String(systemRoles.indexOf(role)).padStart(12, '0')}`;
    await prisma.role.upsert({
      where: { id: roleId },
      update: {},
      create: {
        id: roleId,
        name: role.name,
        system_key: role.system_key,
        is_system: role.is_system,
        permissions: role.permissions,
      },
    });
  }

  console.log('✅ System roles created');

  const superAdminPassword = await bcrypt.hash('SuperAdmin123!', 12);
  const superAdmin = await prisma.user.upsert({
    where: { email: 'superadmin@lms.local' },
    update: {},
    create: {
      email: 'superadmin@lms.local',
      password_hash: superAdminPassword,
      status: 'active',
      email_verified: true,
      profile: {
        create: {
          first_name: 'Super',
          last_name: 'Admin',
          timezone: 'UTC',
        },
      },
    },
    include: { profile: true },
  });

  await prisma.userRole.upsert({
    where: {
      id: '00000000-0000-0000-0000-000000000010',
    },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000010',
      user_id: superAdmin.id,
      role_id: '00000000-0000-0000-0000-000000000000',
      is_primary: true,
    },
  });

  console.log('✅ Super admin created: superadmin@lms.local / SuperAdmin123!');

  const institution = await prisma.institution.upsert({
    where: { slug: 'demo-school' },
    update: {},
    create: {
      slug: 'demo-school',
      name: 'Demo School',
      description: 'A demonstration institution for testing the LMS platform',
      status: 'active',
      subscription_tier: 'premium',
      subscription_status: 'active',
      settings: JSON.stringify({
        timezone: 'Africa/Nairobi',
        date_format: 'DD/MM/YYYY',
        currency: 'KES',
        language: 'en',
        grading_system: 'percentage',
        attendance_mode: 'daily',
        features: {
          ai_assistant: true,
          parent_portal: true,
          finance_module: true,
        },
      }),
      branding: JSON.stringify({
        primary_color: '#2563EB',
      }),
      user_quota: 500,
      max_teachers: 50,
      max_students: 400,
      max_classes: 50,
      created_by: superAdmin.id,
    },
  });

  console.log('✅ Demo institution created: demo-school');

  const currentYear = new Date().getFullYear();
  await prisma.academicYear.upsert({
    where: { id: '00000000-0000-0000-0000-000000000100' },
    update: {},
    create: {
      id: '00000000-0000-0000-0000-000000000100',
      tenant_id: institution.id,
      name: `${currentYear}-${currentYear + 1}`,
      start_date: new Date(currentYear, 0, 1),
      end_date: new Date(currentYear + 1, 11, 31),
      is_current: true,
      created_by: superAdmin.id,
    },
  });

  console.log('✅ Academic year created');

  const demoUsers = [
    { email: 'admin@demo-school.edu', password: 'Admin123!', first: 'School', last: 'Admin', role: 'institution_admin' },
    { email: 'teacher@demo-school.edu', password: 'Teacher123!', first: 'John', last: 'Smith', role: 'teacher' },
    { email: 'student@demo-school.edu', password: 'Student123!', first: 'Alice', last: 'Johnson', role: 'student' },
    { email: 'parent@demo-school.edu', password: 'Parent123!', first: 'Bob', last: 'Johnson', role: 'parent' },
  ];

  for (const demoUser of demoUsers) {
    const hashedPassword = await bcrypt.hash(demoUser.password, 12);
    const user = await prisma.user.upsert({
      where: { email: demoUser.email },
      update: {},
      create: {
        email: demoUser.email,
        password_hash: hashedPassword,
        status: 'active',
        email_verified: true,
        profile: {
          create: {
            first_name: demoUser.first,
            last_name: demoUser.last,
            timezone: 'UTC',
          },
        },
      },
    });

    const roleIdx = systemRoles.findIndex((r) => r.system_key === demoUser.role);
    const roleId = roleIdx >= 0 ? `00000000-0000-0000-0000-${String(roleIdx).padStart(12, '0')}` : '';
    const userRoleId = `00000000-0000-0000-0000-${String(20 + demoUsers.indexOf(demoUser)).padStart(12, '0')}`;

    await prisma.userRole.upsert({
      where: { id: userRoleId },
      update: {},
      create: {
        id: userRoleId,
        user_id: user.id,
        tenant_id: institution.id,
        role_id: roleId,
        is_primary: true,
      },
    });

    console.log(`✅ Demo user created: ${demoUser.email} / ${demoUser.password}`);
  }

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
