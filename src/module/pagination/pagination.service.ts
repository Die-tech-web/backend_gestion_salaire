import { PrismaClient } from "@prisma/client";
import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";

const prisma = new PrismaClient();
const globalPrisma = new GlobalPrismaClient();

export interface PaginationOptions {
  page: number;
  limit: number;
  orderBy?: any;
  where?: any;
  include?: any;
  select?: any;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class PaginationService {
  static async paginate<T>(
    model: any,
    options: PaginationOptions
  ): Promise<PaginatedResult<T>> {
    const { page, limit, orderBy, where, include, select } = options;

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      model.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        ...(include && { include }),
        ...(select && { select }),
      }),
      model.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      total,
      page,
      limit,
      totalPages,
    };
  }

  // Specific pagination methods for each entity
  static async paginateEmployes(
    entrepriseId: number,
    page: number = 1,
    limit: number = 10
  ) {
    // Get users (admins, caissiers) from global database
    const users = await globalPrisma.user.findMany({
      where: { entrepriseId },
      select: {
        id: true,
        nom: true,
        prenom: true,
        email: true,
        telephone: true,
        role: true,
        createdAt: true,
      },
    });

    // Get employees from entreprise database
    const employees = await prisma.employe.findMany({
      where: { entrepriseId },
      select: {
        id: true,
        nom: true,
        prenom: true,
        poste: true,
        salaireBase: true,
        dateEmbauche: true,
        statut: true,
        createdAt: true,
      },
    });

    // Combine and format data
    const allMembers = [
      ...users.map(user => ({
        ...user,
        role: user.role,
        isUser: true,
      })),
      ...employees.map(employee => ({
        ...employee,
        role: 'EMPLOYEE',
        email: null,
        telephone: null,
        isUser: false,
      }))
    ];

    // Sort by createdAt desc
    allMembers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Apply pagination
    const total = allMembers.length;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedData = allMembers.slice(startIndex, endIndex);

    return {
      data: paginatedData,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  static async paginateBulletins(
    entrepriseId: number,
    page: number = 1,
    limit: number = 10,
    filters?: any
  ) {
    const where = { entrepriseId, ...filters };

    return this.paginate(
      prisma.bulletinSalaire,
      {
        page,
        limit,
        where,
        orderBy: { dateGeneration: "desc" },
        include: {
          employe: true,
          payRun: true,
          payments: true,
        },
      }
    );
  }

  static async paginatePayments(
    entrepriseId: number,
    page: number = 1,
    limit: number = 10,
    filters?: any
  ) {
    const where: any = {
      bulletin: {
        entrepriseId: entrepriseId
      },
      ...filters
    };

    return this.paginate(
      prisma.payment,
      {
        page,
        limit,
        where,
        orderBy: { createdAt: "desc" },
        include: {
          bulletin: {
            include: {
              employe: true,
            },
          },
        },
      }
    );
  }

  static async paginatePayRuns(
    entrepriseId: number,
    page: number = 1,
    limit: number = 10
  ) {
    return this.paginate(
      prisma.payRun,
      {
        page,
        limit,
        where: { entrepriseId },
        orderBy: { periode: "desc" },
      }
    );
  }

  static async paginatePointages(
    entrepriseId: number,
    page: number = 1,
    limit: number = 10,
    filters?: any
  ) {
    const where = { entrepriseId, ...filters };

    return this.paginate(
      prisma.pointage,
      {
        page,
        limit,
        where,
        orderBy: { date: "desc" },
        include: {
          employe: true,
        },
      }
    );
  }

}