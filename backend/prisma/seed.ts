import { PrismaClient } from '@prisma/client';
// 复用前端种子数据，保证与 src/data 完全一致（tsx 运行时擦除 type-only 的 @/ 别名）。
import { categories } from '../../src/data/categories';
import { products } from '../../src/data/products';

const prisma = new PrismaClient();

async function clearAll(): Promise<void> {
  await prisma.orderStatusLog.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.review.deleteMany();
  await prisma.productSpec.deleteMany();
  await prisma.variantOption.deleteMany();
  await prisma.variantGroup.deleteMany();
  await prisma.product.deleteMany();
  await prisma.subcategory.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.verificationCode.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.user.deleteMany();
}

async function seedCategories(): Promise<void> {
  for (const [ci, cat] of categories.entries()) {
    const dbCategory = await prisma.category.create({
      data: {
        slug: cat.slug,
        nameZh: cat.name.zh,
        nameEn: cat.name.en,
        taglineZh: cat.tagline.zh,
        taglineEn: cat.tagline.en,
        icon: cat.icon,
        palette: cat.palette,
        sortOrder: ci,
      },
    });
    for (const [si, sub] of cat.subcategories.entries()) {
      await prisma.subcategory.create({
        data: {
          categoryId: dbCategory.id,
          slug: sub.slug,
          nameZh: sub.name.zh,
          nameEn: sub.name.en,
          sortOrder: si,
        },
      });
    }
  }
}

async function seedProducts(): Promise<void> {
  for (const p of products) {
    const category = await prisma.category.findUniqueOrThrow({ where: { slug: p.category } });
    const subcategory = await prisma.subcategory.findFirst({
      where: { categoryId: category.id, slug: p.subcategory },
    });

    const dbProduct = await prisma.product.create({
      data: {
        sku: p.id,
        categoryId: category.id,
        subcategoryId: subcategory?.id ?? null,
        nameZh: p.name.zh,
        nameEn: p.name.en,
        descriptionZh: p.description.zh,
        descriptionEn: p.description.en,
        specZh: p.spec.zh,
        specEn: p.spec.en,
        priceCents: Math.round(p.price * 100),
        compareAtPriceCents: p.originalPrice ? Math.round(p.originalPrice * 100) : null,
        stock: p.stock,
        salesCount: p.sales,
        badge: p.badge ?? null,
        status: 'active',
        rating: p.rating,
        reviewCount: p.reviewCount,
        tags: p.tags,
        palette: p.palette,
        highlights: p.highlights,
        details: p.details,
      },
    });

    for (const [gi, group] of p.variants.entries()) {
      const dbGroup = await prisma.variantGroup.create({
        data: {
          productId: dbProduct.id,
          code: group.id,
          nameZh: group.label.zh,
          nameEn: group.label.en,
          sortOrder: gi,
        },
      });
      for (const [oi, option] of group.options.entries()) {
        await prisma.variantOption.create({
          data: {
            groupId: dbGroup.id,
            code: option.id,
            labelZh: option.label.zh,
            labelEn: option.label.en,
            extraPriceCents: 0,
            stock: p.stock,
            sortOrder: oi,
          },
        });
      }
    }

    for (const [si, spec] of p.specs.entries()) {
      await prisma.productSpec.create({
        data: {
          productId: dbProduct.id,
          labelZh: spec.label.zh,
          labelEn: spec.label.en,
          valueZh: spec.value.zh,
          valueEn: spec.value.en,
          sortOrder: si,
        },
      });
    }

    for (const review of p.reviews) {
      await prisma.review.create({
        data: {
          productId: dbProduct.id,
          displayName: review.user.zh,
          rating: review.rating,
          variantText: review.variant.zh,
          contentZh: review.content.zh,
          contentEn: review.content.en,
          status: 'published',
          createdAt: new Date(review.date),
        },
      });
    }
  }
}

async function seedDemoUser(): Promise<void> {
  const user = await prisma.user.create({
    data: {
      email: 'demo@haowuyigou.example',
      displayName: 'demo',
      addresses: {
        create: [
          {
            recipient: '林小满',
            phone: '13800138000',
            province: '浙江省',
            city: '杭州市',
            district: '西湖区',
            detail: '文三路 90 号 5 幢 302',
            postalCode: '310012',
            isDefault: true,
          },
          {
            recipient: '林小满',
            phone: '13800138000',
            province: '广东省',
            city: '深圳市',
            district: '南山区',
            detail: '科技园南区 8 栋 501',
            postalCode: '518000',
            isDefault: false,
          },
        ],
      },
    },
  });
  console.log(`[seed] demo user id=${user.id}`);
}

async function main(): Promise<void> {
  console.log('[seed] clearing existing data...');
  await clearAll();
  console.log('[seed] seeding categories...');
  await seedCategories();
  console.log('[seed] seeding products...');
  await seedProducts();
  console.log('[seed] seeding demo user...');
  await seedDemoUser();
  console.log(`[seed] done: ${categories.length} categories, ${products.length} products.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
