import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Internship from "@/models/Internship";
import Company from "@/models/Company";
import InternshipCategory from "@/models/InternshipCategory";
import User from "@/models/User";
import bcrypt from "bcryptjs";

// Helper to seed data if empty
async function seedIfNeeded() {
  const count = await Internship.countDocuments();
  if (count > 0) return;

  console.log("Seeding initial categories, companies, and internships...");

  // 1. Seed Categories
  const techCat = await InternshipCategory.findOneAndUpdate(
    { slug: "teknologi" },
    { name: "Teknologi", slug: "teknologi" },
    { upsert: true, new: true }
  );
  const designCat = await InternshipCategory.findOneAndUpdate(
    { slug: "desain-kreatif" },
    { name: "Desain Kreatif", slug: "desain-kreatif" },
    { upsert: true, new: true }
  );
  const marketingCat = await InternshipCategory.findOneAndUpdate(
    { slug: "pemasaran" },
    { name: "Pemasaran", slug: "pemasaran" },
    { upsert: true, new: true }
  );
  const adminCat = await InternshipCategory.findOneAndUpdate(
    { slug: "administrasi" },
    { name: "Administrasi", slug: "administrasi" },
    { upsert: true, new: true }
  );

  // Seed Super Admin
  const adminPasswordHash = await bcrypt.hash("AdminPassword123!", 10);
  await User.findOneAndUpdate(
    { email: "admin@maganghub.go.id" },
    {
      email: "admin@maganghub.go.id",
      passwordHash: adminPasswordHash,
      role: "Super Admin",
      status: "Active",
      emailVerified: true,
    },
    { upsert: true, new: true }
  );

  // 2. Create mock company users
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const gotoUser = await User.findOneAndUpdate(
    { email: "goto@company.com" },
    { email: "goto@company.com", passwordHash, role: "Company", status: "Active", emailVerified: true },
    { upsert: true, new: true }
  );
  const telkomUser = await User.findOneAndUpdate(
    { email: "telkom@company.com" },
    { email: "telkom@company.com", passwordHash, role: "Company", status: "Active", emailVerified: true },
    { upsert: true, new: true }
  );
  const vercelUser = await User.findOneAndUpdate(
    { email: "vercel@company.com" },
    { email: "vercel@company.com", passwordHash, role: "Company", status: "Active", emailVerified: true },
    { upsert: true, new: true }
  );
  const linearUser = await User.findOneAndUpdate(
    { email: "linear@company.com" },
    { email: "linear@company.com", passwordHash, role: "Company", status: "Active", emailVerified: true },
    { upsert: true, new: true }
  );

  // 3. Create Company Profiles
  const gotoCo = await Company.findOneAndUpdate(
    { userId: gotoUser._id },
    {
      userId: gotoUser._id,
      companyName: "PT GoTo Gojek Tokopedia",
      slug: "goto",
      website: "https://gotocompany.com",
      description: "Ekosistem teknologi terbesar di Indonesia yang menggabungkan layanan on-demand, e-commerce, dan finansial.",
      address: "Gedung Pasaraya Blok M Gedung B, Jakarta Selatan",
      verificationStatus: "Approved",
      logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=60",
    },
    { upsert: true, new: true }
  );

  const telkomCo = await Company.findOneAndUpdate(
    { userId: telkomUser._id },
    {
      userId: telkomUser._id,
      companyName: "PT Telekomunikasi Indonesia",
      slug: "telkom",
      website: "https://telkom.co.id",
      description: "Perusahaan informasi dan komunikasi serta penyedia jasa dan jaringan telekomunikasi terbesar di Indonesia.",
      address: "Telkom Landmark Tower, Jalan Jenderal Gatot Subroto, Jakarta Selatan",
      verificationStatus: "Approved",
      logo: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=100&auto=format&fit=crop&q=60",
    },
    { upsert: true, new: true }
  );

  const vercelCo = await Company.findOneAndUpdate(
    { userId: vercelUser._id },
    {
      userId: vercelUser._id,
      companyName: "Vercel Indonesia",
      slug: "vercel",
      website: "https://vercel.com",
      description: "Platform cloud untuk developer frontend yang menyediakan hosting web statis, serverless functions, dan framework Next.js.",
      address: "Sudirman Central Business District, Jakarta Pusat",
      verificationStatus: "Approved",
      logo: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=60",
    },
    { upsert: true, new: true }
  );

  const linearCo = await Company.findOneAndUpdate(
    { userId: linearUser._id },
    {
      userId: linearUser._id,
      companyName: "Linear Tech Indonesia",
      slug: "linear",
      website: "https://linear.app",
      description: "Alat manajemen proyek terkemuka untuk melacak isu, mengelola siklus rilis sprint, dan mengatur roadmap produk.",
      address: "Mega Kuningan Barat, Jakarta Selatan",
      verificationStatus: "Approved",
      logo: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=100&auto=format&fit=crop&q=60",
    },
    { upsert: true, new: true }
  );

  // 4. Create Internships
  await Internship.create([
    {
      companyId: gotoCo._id,
      categoryId: techCat._id,
      title: "Frontend Developer Intern",
      slug: "frontend-developer-intern-goto",
      description: "Kami mencari anak muda berbakat untuk bergabung dengan tim Frontend di GoTo. Anda akan berkesempatan untuk berkontribusi pada aplikasi web berskala besar, menulis kode React/Next.js yang bersih, dan bekerja sama dengan UI/UX Designer.",
      requirements: "• Mahasiswa tingkat akhir atau baru lulus dari jurusan Ilmu Komputer atau setara.\n• Memiliki pemahaman dasar tentang HTML, CSS, JavaScript, dan React.js.\n• Familiar dengan Git untuk version control.\n• Bersedia magang selama 6 bulan secara hybrid.",
      benefits: "• Uang saku bulanan kompetitif.\n• Mentorship langsung dari Senior Engineer.\n• Akses penuh ke kelas pelatihan internal.\n• Peluang karir pasca magang.",
      quota: 4,
      duration: 6,
      location: "Jakarta (Hybrid)",
      workType: "Hybrid",
      deadline: new Date("2026-10-31"),
      status: "Active",
    },
    {
      companyId: telkomCo._id,
      categoryId: designCat._id,
      title: "UI/UX Designer Intern",
      slug: "ui-ux-designer-intern-telkom",
      description: "Bergabunglah dengan tim Desain Produk Telkom untuk menciptakan pengalaman pengguna yang mulus pada portal digital layanan nasional kami. Anda akan melakukan user research, membuat wireframe, dan mendesain UI berkualitas tinggi menggunakan Figma.",
      requirements: "• Mahasiswa aktif jurusan DKV, Sistem Informasi, atau bidang terkait.\n• Memiliki portofolio desain UI/UX yang menunjukkan pemecahan masalah visual.\n• Mahir menggunakan Figma dan tool prototyping lainnya.\n• Komunikatif dan bersemangat bekerja dalam tim lintas fungsional.",
      benefits: "• Uang saku bulanan.\n• Sertifikat resmi magang industri bersertifikat Kemnaker.\n• Ruang kerja modern dengan fasilitas lengkap.",
      quota: 2,
      duration: 3,
      location: "Bandung (Onsite)",
      workType: "Onsite",
      deadline: new Date("2026-09-30"),
      status: "Active",
    },
    {
      companyId: vercelCo._id,
      categoryId: marketingCat._id,
      title: "Digital Marketing Specialist",
      slug: "digital-marketing-specialist-vercel",
      description: "Bantu kami memperluas jangkauan Vercel di Asia Tenggara. Anda akan merancang kampanye sosial media, memantau SEO, dan menganalisis traffic kampanye untuk pengenalan Next.js di komunitas developer Indonesia.",
      requirements: "• Memiliki ketertarikan tinggi di bidang pemasaran digital dan teknologi web.\n• Memahami dasar-dasar SEO, Google Analytics, dan pengelolaan media sosial.\n• Kemampuan menulis dalam bahasa Indonesia dan bahasa Inggris yang baik.\n• Berorientasi pada data.",
      benefits: "• Uang saku setara standar global.\n• Waktu kerja fleksibel (100% remote).\n• Kesempatan bekerja di lingkungan multinasional.",
      quota: 1,
      duration: 6,
      location: "Remote (Luar Negeri)",
      workType: "Remote",
      deadline: new Date("2026-12-15"),
      status: "Active",
    },
    {
      companyId: linearCo._id,
      categoryId: techCat._id,
      title: "Backend Engineer Intern",
      slug: "backend-engineer-intern-linear",
      description: "Ikut serta dalam membangun backend layanan yang cepat dan andal. Anda akan bekerja dengan Node.js, Express, TypeScript, dan database MongoDB untuk menyusun API yang scalable dan efisien.",
      requirements: "• Mahasiswa jurusan Teknik Informatika atau sejenis.\n• Memahami konsep database relational/non-relational.\n• Memahami dasar-dasar API RESTful.\n• Memiliki kemauan belajar hal-baru dengan cepat.",
      benefits: "• Uang saku bulanan menarik.\n• Mac/peralatan kerja disediakan.\n• Mentorship intensif oleh lead engineer.",
      quota: 3,
      duration: 6,
      location: "Jakarta (Remote)",
      workType: "Remote",
      deadline: new Date("2026-11-30"),
      status: "Active",
    },
  ]);
  console.log("Seeding complete.");
}

export async function GET(request: Request) {
  try {
    await dbConnect();
    await seedIfNeeded();

    const { searchParams } = new URL(request.url);
    const keyword = searchParams.get("keyword") || "";
    const location = searchParams.get("location") || "";
    const province = searchParams.get("province") || "";
    const city = searchParams.get("city") || "";
    const district = searchParams.get("district") || "";
    const category = searchParams.get("category") || ""; // Can be slug or ID
    const workType = searchParams.get("workType") || ""; // Onsite, Remote, Hybrid
    const duration = searchParams.get("duration") || ""; // in months

    // Build filter query
    const query: any = {
      isDeleted: false,
      status: "Active",
    };

    // Keyword search (title/description/requirements)
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
        { requirements: { $regex: keyword, $options: "i" } },
      ];
    }

    // Location filter (legacy)
    if (location) {
      query.location = { $regex: location, $options: "i" };
    }

    // Structured regional filters
    if (province) {
      query.province = { $regex: province, $options: "i" };
    }
    if (city) {
      query.city = { $regex: city, $options: "i" };
    }
    if (district) {
      query.district = { $regex: district, $options: "i" };
    }

    // Work Type filter
    if (workType) {
      query.workType = workType;
    }

    // Duration filter
    if (duration) {
      query.duration = Number(duration);
    }

    // Category filter
    if (category) {
      // Check if it's a valid ObjectId or a slug
      if (category.match(/^[0-9a-fA-F]{24}$/)) {
        query.categoryId = category;
      } else {
        // Find category by slug
        const foundCategory = await InternshipCategory.findOne({ slug: category });
        if (foundCategory) {
          query.categoryId = foundCategory._id;
        } else {
          // If category not found, return empty array
          return NextResponse.json({
            success: true,
            data: [],
          });
        }
      }
    }

    // Fetch matching internships
    const internships = await Internship.find(query)
      .populate({
        path: "companyId",
        select: "companyName logo description address slug website verificationStatus",
      })
      .populate({
        path: "categoryId",
        select: "name slug",
      })
      .sort({ createdAt: -1 });

    return NextResponse.json({
      success: true,
      data: internships,
    });
  } catch (error: any) {
    console.error("Internship list fetch error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Terjadi kesalahan pada server" },
      { status: 500 }
    );
  }
}
