import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('1234', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@teachme.com' },
    update: { password_hash: adminPassword },
    create: {
      email: 'admin@teachme.com',
      password_hash: adminPassword,
      role: 'admin',
      is_active: true,
    },
  });
  console.log('✅ Created admin user:', admin.email);

  // Create multiple teachers
  const teachers = [
    {
      email: 'teacher@teachme.com',
      name: 'Nguyễn Văn A',
      nationality: 'Vietnam',
      languages: ['Vietnamese', 'English'],
      skills: ['Math', 'Physics'],
      bio: JSON.stringify([
        { type: 'text', content: 'Giáo viên có 10 năm kinh nghiệm giảng dạy toán học và vật lý. Tôi chuyên về phương pháp giảng dạy hiện đại, giúp học sinh hiểu sâu và áp dụng kiến thức vào thực tế.' }
      ]),
      teaching_locations: ['Hanoi', 'Ho Chi Minh City'],
      available_teaching_slots: ['Thứ 2 9:00-11:00', 'Thứ 4 14:00-16:00', 'Thứ 6 18:00-20:00'],
    },
    {
      email: 'teacher2@teachme.com',
      name: 'Trần Thị B',
      nationality: 'Vietnam',
      languages: ['Vietnamese', 'English', 'French'],
      skills: ['English', 'French', 'Communication'],
      bio: JSON.stringify([
        { type: 'text', content: 'Giáo viên tiếng Anh và tiếng Pháp với chứng chỉ quốc tế. Tôi đã giảng dạy cho hàng trăm học viên từ cơ bản đến nâng cao.' }
      ]),
      teaching_locations: ['Hanoi', 'Da Nang'],
      available_teaching_slots: ['Thứ 3 8:00-10:00', 'Thứ 5 15:00-17:00', 'Thứ 7 9:00-11:00'],
    },
    {
      email: 'teacher3@teachme.com',
      name: 'Lê Văn C',
      nationality: 'Vietnam',
      languages: ['Vietnamese', 'English'],
      skills: ['Programming', 'Web Development', 'JavaScript', 'React'],
      bio: JSON.stringify([
        { type: 'text', content: 'Full-stack developer với 8 năm kinh nghiệm. Tôi đã làm việc cho nhiều công ty công nghệ và có kinh nghiệm giảng dạy lập trình cho người mới bắt đầu.' }
      ]),
      teaching_locations: ['Ho Chi Minh City', 'Hanoi'],
      available_teaching_slots: ['Thứ 2 19:00-21:00', 'Thứ 4 19:00-21:00', 'Chủ nhật 14:00-17:00'],
    },
    {
      email: 'teacher4@teachme.com',
      name: 'Phạm Thị D',
      nationality: 'Vietnam',
      languages: ['Vietnamese', 'English', 'Chinese'],
      skills: ['Chinese', 'Business Chinese', 'HSK Preparation'],
      bio: JSON.stringify([
        { type: 'text', content: 'Giáo viên tiếng Trung chuyên nghiệp, có chứng chỉ HSK 6. Tôi chuyên dạy tiếng Trung cho mục đích kinh doanh và luyện thi HSK.' }
      ]),
      teaching_locations: ['Hanoi'],
      available_teaching_slots: ['Thứ 3 9:00-11:00', 'Thứ 5 9:00-11:00', 'Thứ 7 14:00-16:00'],
    },
  ];

  const createdTeachers = [];
  for (const teacherData of teachers) {
    const password = await bcrypt.hash('1234', 10);
    const user = await prisma.user.upsert({
      where: { email: teacherData.email },
      update: { password_hash: password },
      create: {
        email: teacherData.email,
        password_hash: password,
        role: 'teacher',
        is_active: true,
      },
    });

    const profile = await prisma.teacherProfile.upsert({
      where: { user_id: user.id },
      update: {},
      create: {
        user_id: user.id,
        name: teacherData.name,
        nationality: teacherData.nationality,
        languages: JSON.stringify(teacherData.languages),
        skills: JSON.stringify(teacherData.skills),
        bio: teacherData.bio,
        teaching_locations: JSON.stringify(teacherData.teaching_locations),
        available_teaching_slots: JSON.stringify(teacherData.available_teaching_slots),
      },
    });
    createdTeachers.push(profile);
    console.log(`✅ Created teacher: ${teacherData.name} (${teacherData.email})`);
  }

  // Create parent categories (level 1)
  const parentCategories = [
    {
      name: 'Nghệ thuật & Sáng tạo',
      slug: 'nghe-thuat-sang-tao',
      icon: '🎨',
      description: 'Các khóa học về nghệ thuật và sáng tạo',
      is_active: true,
    },
    {
      name: 'Công nghệ & Lập trình',
      slug: 'cong-nghe-lap-trinh',
      icon: '💻',
      description: 'Các khóa học về công nghệ và lập trình',
      is_active: true,
    },
    {
      name: 'Khoa học & Toán học',
      slug: 'khoa-hoc-toan-hoc',
      icon: '🔬',
      description: 'Các khóa học về khoa học và toán học',
      is_active: true,
    },
    {
      name: 'Kinh doanh & Kỹ năng',
      slug: 'kinh-doanh-ky-nang',
      icon: '💼',
      description: 'Các khóa học về kinh doanh và kỹ năng',
      is_active: true,
    },
    {
      name: 'Thể thao & Sức khỏe',
      slug: 'the-thao-suc-khoe',
      icon: '🏃',
      description: 'Các khóa học về thể thao và sức khỏe',
      is_active: true,
    },
    {
      name: 'Nấu ăn & Ẩm thực',
      slug: 'nau-an-am-thuc',
      icon: '🍳',
      description: 'Các khóa học về nấu ăn và ẩm thực',
      is_active: true,
    },
    {
      name: 'Kỹ năng sống',
      slug: 'ky-nang-song',
      icon: '🛠️',
      description: 'Các khóa học về kỹ năng sống',
      is_active: true,
    },
    {
      name: 'Khác',
      slug: 'khac',
      icon: '📚',
      description: 'Các khóa học khác',
      is_active: true,
    },
  ];

  const createdParentCategories = [];
  for (const category of parentCategories) {
    const created = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
    createdParentCategories.push(created);
    console.log(`✅ Created parent category: ${created.name}`);
  }

  // Helper function to get parent category by slug
  const getParentCategory = (slug: string) => createdParentCategories.find(c => c.slug === slug);

  // Create child categories (level 2)
  const childCategories = [
    // Nghệ thuật & Sáng tạo
    { name: 'Hội họa', slug: 'hoi-hoa', parentSlug: 'nghe-thuat-sang-tao', icon: '🖼️' },
    { name: 'Âm nhạc', slug: 'am-nhac', parentSlug: 'nghe-thuat-sang-tao', icon: '🎵' },
    { name: 'Nhạc cụ', slug: 'nhac-cu', parentSlug: 'nghe-thuat-sang-tao', icon: '🎸' },
    { name: 'Nhiếp ảnh', slug: 'nhiep-anh', parentSlug: 'nghe-thuat-sang-tao', icon: '📷' },
    { name: 'Thiết kế đồ họa', slug: 'thiet-ke-do-hoa', parentSlug: 'nghe-thuat-sang-tao', icon: '🎨' },
    { name: 'Thủ công', slug: 'thu-cong', parentSlug: 'nghe-thuat-sang-tao', icon: '✂️' },
    { name: 'Khác', slug: 'nghe-thuat-khac', parentSlug: 'nghe-thuat-sang-tao', icon: '🎭' },
    
    // Công nghệ & Lập trình
    { name: 'Lập trình game', slug: 'lap-trinh-game', parentSlug: 'cong-nghe-lap-trinh', icon: '🎮' },
    { name: 'Lập trình web', slug: 'lap-trinh-web', parentSlug: 'cong-nghe-lap-trinh', icon: '🌐' },
    { name: 'Lập trình mobile', slug: 'lap-trinh-mobile', parentSlug: 'cong-nghe-lap-trinh', icon: '📱' },
    { name: 'Khoa học dữ liệu', slug: 'khoa-hoc-du-lieu', parentSlug: 'cong-nghe-lap-trinh', icon: '📊' },
    { name: 'AI', slug: 'ai', parentSlug: 'cong-nghe-lap-trinh', icon: '🤖' },
    { name: 'Tin học văn phòng', slug: 'tin-hoc-van-phong', parentSlug: 'cong-nghe-lap-trinh', icon: '💼' },
    { name: 'Thiết kế UI/UX', slug: 'thiet-ke-ui-ux', parentSlug: 'cong-nghe-lap-trinh', icon: '🎨' },
    { name: 'Khác', slug: 'cong-nghe-khac', parentSlug: 'cong-nghe-lap-trinh', icon: '⚙️' },
    
    // Khoa học & Toán học
    { name: 'Toán học', slug: 'toan-hoc', parentSlug: 'khoa-hoc-toan-hoc', icon: '📐' },
    { name: 'Vật lý', slug: 'vat-ly', parentSlug: 'khoa-hoc-toan-hoc', icon: '⚛️' },
    { name: 'Hóa học', slug: 'hoa-hoc', parentSlug: 'khoa-hoc-toan-hoc', icon: '🧪' },
    { name: 'Sinh học', slug: 'sinh-hoc', parentSlug: 'khoa-hoc-toan-hoc', icon: '🧬' },
    { name: 'Khoa học máy tính', slug: 'khoa-hoc-may-tinh', parentSlug: 'khoa-hoc-toan-hoc', icon: '💻' },
    { name: 'Khác', slug: 'khoa-hoc-khac', parentSlug: 'khoa-hoc-toan-hoc', icon: '🔬' },
    
    // Kinh doanh & Kỹ năng
    { name: 'Kinh doanh', slug: 'kinh-doanh', parentSlug: 'kinh-doanh-ky-nang', icon: '💼' },
    { name: 'Marketing', slug: 'marketing', parentSlug: 'kinh-doanh-ky-nang', icon: '📢' },
    { name: 'Tài chính', slug: 'tai-chinh', parentSlug: 'kinh-doanh-ky-nang', icon: '💰' },
    { name: 'Kỹ năng mềm', slug: 'ky-nang-mem', parentSlug: 'kinh-doanh-ky-nang', icon: '🤝' },
    { name: 'Khởi nghiệp', slug: 'khoi-nghiep', parentSlug: 'kinh-doanh-ky-nang', icon: '🚀' },
    { name: 'Khác', slug: 'kinh-doanh-khac', parentSlug: 'kinh-doanh-ky-nang', icon: '📈' },
    
    // Thể thao & Sức khỏe
    { name: 'Yoga', slug: 'yoga', parentSlug: 'the-thao-suc-khoe', icon: '🧘' },
    { name: 'Thể dục', slug: 'the-duc', parentSlug: 'the-thao-suc-khoe', icon: '🏋️' },
    { name: 'Võ thuật', slug: 'vo-thuat', parentSlug: 'the-thao-suc-khoe', icon: '🥋' },
    { name: 'Bơi lội', slug: 'boi-loi', parentSlug: 'the-thao-suc-khoe', icon: '🏊' },
    { name: 'Nhảy múa', slug: 'nhay-mua', parentSlug: 'the-thao-suc-khoe', icon: '💃' },
    { name: 'Chạy bộ', slug: 'chay-bo', parentSlug: 'the-thao-suc-khoe', icon: '🏃' },
    { name: 'Đạp xe', slug: 'dap-xe', parentSlug: 'the-thao-suc-khoe', icon: '🚴' },
    { name: 'Bóng đá', slug: 'bong-da', parentSlug: 'the-thao-suc-khoe', icon: '⚽' },
    { name: 'Bóng rổ', slug: 'bong-ro', parentSlug: 'the-thao-suc-khoe', icon: '🏀' },
    { name: 'Tennis', slug: 'tennis', parentSlug: 'the-thao-suc-khoe', icon: '🎾' },
    { name: 'Cầu lông', slug: 'cau-long', parentSlug: 'the-thao-suc-khoe', icon: '🏸' },
    { name: 'Pickleball', slug: 'pickleball', parentSlug: 'the-thao-suc-khoe', icon: '🏓' },
    { name: 'Khác', slug: 'the-thao-khac', parentSlug: 'the-thao-suc-khoe', icon: '⚽' },
    
    // Nấu ăn & Ẩm thực
    { name: 'Nấu ăn', slug: 'nau-an', parentSlug: 'nau-an-am-thuc', icon: '🍳' },
    { name: 'Làm bánh', slug: 'lam-banh', parentSlug: 'nau-an-am-thuc', icon: '🎂' },
    { name: 'Pha chế', slug: 'pha-che', parentSlug: 'nau-an-am-thuc', icon: '☕' },
    { name: 'Nấu ăn Việt Nam', slug: 'nau-an-viet-nam', parentSlug: 'nau-an-am-thuc', icon: '🍜' },
    { name: 'Nấu ăn Á', slug: 'nau-an-a', parentSlug: 'nau-an-am-thuc', icon: '🍱' },
    { name: 'Nấu ăn Âu', slug: 'nau-an-au', parentSlug: 'nau-an-am-thuc', icon: '🍝' },
    { name: 'Đồ uống', slug: 'do-uong', parentSlug: 'nau-an-am-thuc', icon: '🥤' },
    { name: 'Trang trí món ăn', slug: 'trang-tri-mon-an', parentSlug: 'nau-an-am-thuc', icon: '🎨' },
    { name: 'Khác', slug: 'am-thuc-khac', parentSlug: 'nau-an-am-thuc', icon: '🍽️' },
    
    // Kỹ năng sống
    { name: 'Sửa chữa', slug: 'sua-chua', parentSlug: 'ky-nang-song', icon: '🔧' },
    { name: 'May vá', slug: 'may-va', parentSlug: 'ky-nang-song', icon: '🧵' },
    { name: 'Dọn dẹp', slug: 'don-dep', parentSlug: 'ky-nang-song', icon: '🧹' },
    { name: 'Quản lý tài chính cá nhân', slug: 'quan-ly-tai-chinh-ca-nhan', parentSlug: 'ky-nang-song', icon: '💰' },
    { name: 'Kỹ năng sống độc lập', slug: 'ky-nang-song-doc-lap', parentSlug: 'ky-nang-song', icon: '🏠' },
    { name: 'Sơ cứu', slug: 'so-cuu', parentSlug: 'ky-nang-song', icon: '🩹' },
    { name: 'Quản lý thời gian', slug: 'quan-ly-thoi-gian', parentSlug: 'ky-nang-song', icon: '⏰' },
    { name: 'Giao tiếp', slug: 'giao-tiep', parentSlug: 'ky-nang-song', icon: '💬' },
    { name: 'Khác', slug: 'ky-nang-song-khac', parentSlug: 'ky-nang-song', icon: '🛠️' },
    
    // Khác
    { name: 'Ngoại ngữ khác', slug: 'ngoai-ngu-khac', parentSlug: 'khac', icon: '🌍' },
    { name: 'Kỹ năng đặc biệt', slug: 'ky-nang-dac-biet', parentSlug: 'khac', icon: '⭐' },
    { name: 'Sở thích', slug: 'so-thich', parentSlug: 'khac', icon: '🎯' },
    { name: 'Khác', slug: 'khac-khac', parentSlug: 'khac', icon: '📚' },
  ];

  const createdChildCategories = [];
  for (const child of childCategories) {
    const parent = getParentCategory(child.parentSlug);
    if (parent) {
      const created = await prisma.category.upsert({
        where: { slug: child.slug },
        update: { parent_id: parent.id },
        create: {
          name: child.name,
          slug: child.slug,
          icon: child.icon,
          description: `Các khóa học về ${child.name}`,
          parent_id: parent.id,
          is_active: true,
        },
      });
      createdChildCategories.push(created);
      console.log(`✅ Created child category: ${created.name} (parent: ${parent.name})`);
    }
  }

  // Combine all categories for course assignment
  const createdCategories = [...createdParentCategories, ...createdChildCategories];

  // Helper function to get category by slug
  const getCategory = (slug: string) => createdCategories.find(c => c.slug === slug);

  // Create sample courses with rich content
  const courses = [
    {
      id: 'course-1',
      teacher: createdTeachers[0],
      category: getCategory('toan-hoc'), // Child category under "Khoa học & Toán học"
      title: 'Toán học cơ bản - Lớp 10',
      language: 'Tiếng Việt',
      course_overview: JSON.stringify([
        { type: 'text', content: 'Khóa học toán học cơ bản dành cho học sinh lớp 10, bao gồm đại số, hình học và giải tích.' },
        { type: 'text', content: 'Chúng ta sẽ học từ những khái niệm cơ bản nhất đến các bài toán phức tạp hơn.' }
      ]),
      learning_outcomes: JSON.stringify([
        { type: 'text', content: 'Nắm vững kiến thức toán học cơ bản' },
        { type: 'text', content: 'Giải được các bài toán từ dễ đến khó' },
        { type: 'text', content: 'Áp dụng kiến thức vào thực tế' }
      ]),
      teaching_method: JSON.stringify([
        { type: 'text', content: 'Lý thuyết kết hợp thực hành' },
        { type: 'text', content: 'Bài tập về nhà và kiểm tra định kỳ' }
      ]),
      expected_duration: '3 tháng',
      is_published: true,
    },
    {
      id: 'course-3',
      teacher: createdTeachers[2],
      category: getCategory('lap-trinh-web'),
      title: 'Lập trình JavaScript từ cơ bản đến nâng cao',
      language: 'Tiếng Việt',
      course_overview: JSON.stringify([
        { type: 'text', content: 'Khóa học lập trình JavaScript toàn diện, từ cú pháp cơ bản đến các framework hiện đại như React, Node.js.' }
      ]),
      learning_outcomes: JSON.stringify([
        { type: 'text', content: 'Thành thạo JavaScript' },
        { type: 'text', content: 'Có thể xây dựng ứng dụng web full-stack' }
      ]),
      teaching_method: JSON.stringify([
        { type: 'text', content: 'Thực hành coding, dự án thực tế, code review' }
      ]),
      expected_duration: '4 tháng',
      is_published: true,
    },
    {
      id: 'course-4',
      teacher: createdTeachers[0],
      category: getCategory('vat-ly'),
      title: 'Vật lý lớp 11 - Điện học',
      language: 'Tiếng Việt',
      course_overview: JSON.stringify([
        { type: 'text', content: 'Khóa học vật lý chuyên sâu về điện học, bao gồm dòng điện, điện trường, từ trường và các ứng dụng thực tế.' }
      ]),
      learning_outcomes: JSON.stringify([
        { type: 'text', content: 'Hiểu rõ các khái niệm về điện học' },
        { type: 'text', content: 'Giải được các bài toán về mạch điện' }
      ]),
      teaching_method: JSON.stringify([
        { type: 'text', content: 'Lý thuyết kết hợp thí nghiệm thực tế' }
      ]),
      expected_duration: '2.5 tháng',
      is_published: true,
    },
    {
      id: 'course-6',
      teacher: createdTeachers[2],
      category: getCategory('lap-trinh-web'),
      title: 'React.js - Xây dựng ứng dụng web hiện đại',
      language: 'Tiếng Việt',
      course_overview: JSON.stringify([
        { type: 'text', content: 'Khóa học React.js từ cơ bản đến nâng cao, học cách xây dựng ứng dụng web single-page application (SPA) hiện đại.' }
      ]),
      learning_outcomes: JSON.stringify([
        { type: 'text', content: 'Thành thạo React.js và các hooks' },
        { type: 'text', content: 'Xây dựng được ứng dụng web hoàn chỉnh' }
      ]),
      teaching_method: JSON.stringify([
        { type: 'text', content: 'Hands-on coding, dự án thực tế' }
      ]),
      expected_duration: '2.5 tháng',
      is_published: true,
    },
    {
      id: 'course-8',
      teacher: createdTeachers[2],
      category: getCategory('lap-trinh-web'),
      title: 'Node.js và Express - Backend Development',
      language: 'Tiếng Việt',
      course_overview: JSON.stringify([
        { type: 'text', content: 'Khóa học xây dựng backend với Node.js và Express, học cách tạo RESTful API, kết nối database và deploy ứng dụng.' }
      ]),
      learning_outcomes: JSON.stringify([
        { type: 'text', content: 'Xây dựng được RESTful API' },
        { type: 'text', content: 'Kết nối và làm việc với database' }
      ]),
      teaching_method: JSON.stringify([
        { type: 'text', content: 'Thực hành xây dựng API, dự án thực tế' }
      ]),
      expected_duration: '3 tháng',
      is_published: true,
    },
  ];

  const createdCourses = [];
  for (const courseData of courses) {
    if (courseData.teacher && courseData.category) {
      const course = await prisma.course.upsert({
        where: { id: courseData.id },
        update: {},
        create: {
          id: courseData.id,
          teacher_id: courseData.teacher.id,
          category_id: courseData.category.id,
          title: courseData.title,
          language: courseData.language,
          course_overview: courseData.course_overview,
          learning_outcomes: courseData.learning_outcomes,
          teaching_method: courseData.teaching_method,
          expected_duration: courseData.expected_duration,
          is_published: courseData.is_published,
        },
      });
      createdCourses.push(course);
      console.log(`✅ Created course: ${course.title}`);
    }
  }

  // Create sample registrations
  const registrations = [
    {
      course: createdCourses.find(c => c.id === 'course-1'),
      student_name: 'Nguyễn Văn Học',
      phone: '0901234567',
      student_location: 'Hà Nội',
      note: 'Muốn học vào buổi tối',
      available_time_slots: ['Thứ 2 19:00-21:00', 'Thứ 4 19:00-21:00'],
    },
    {
      course: createdCourses.find(c => c.id === 'course-1'),
      student_name: 'Trần Thị Sinh',
      phone: '0912345678',
      student_location: 'Hồ Chí Minh',
      note: 'Cần học gấp để thi học kỳ',
      available_time_slots: ['Thứ 3 14:00-16:00', 'Thứ 5 14:00-16:00'],
    },
    {
      course: createdCourses.find(c => c.id === 'course-3'),
      student_name: 'Phạm Thị Code',
      phone: '0934567890',
      student_location: 'Hà Nội',
      note: 'Có kinh nghiệm HTML/CSS, muốn học JavaScript',
      available_time_slots: ['Thứ 3 19:00-21:00', 'Thứ 5 19:00-21:00', 'Chủ nhật 14:00-17:00'],
    },
    {
      course: createdCourses.find(c => c.id === 'course-4'),
      student_name: 'Hoàng Văn Lý',
      phone: '0945678901',
      student_location: 'Hà Nội',
      note: 'Học để thi đại học',
      available_time_slots: ['Thứ 2 14:00-16:00', 'Thứ 4 14:00-16:00'],
    },
  ];

  for (const regData of registrations) {
    if (regData.course) {
      await prisma.registration.create({
        data: {
          course_id: regData.course.id,
          student_name: regData.student_name,
          phone: regData.phone,
          student_location: regData.student_location,
          note: regData.note,
          available_time_slots: JSON.stringify(regData.available_time_slots),
        },
      });
      console.log(`✅ Created registration: ${regData.student_name} for ${regData.course.title}`);
    }
  }

  console.log('🎉 Seeding completed!');
  console.log(`📊 Summary:`);
  console.log(`   - Users: ${await prisma.user.count()}`);
  console.log(`   - Teachers: ${await prisma.teacherProfile.count()}`);
  console.log(`   - Categories: ${await prisma.category.count()}`);
  console.log(`   - Courses: ${await prisma.course.count()}`);
  console.log(`   - Registrations: ${await prisma.registration.count()}`);

  const { syncAllCategoryTranslations } = await import(
    '../lib/category-translations/sync'
  );
  console.log('🌐 Syncing category translations (vi → en)...');
  const catSync = await syncAllCategoryTranslations();
  console.log(
    `✅ Category translations: ${catSync.succeeded}/${catSync.total} (${catSync.failed} failed)`
  );
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
