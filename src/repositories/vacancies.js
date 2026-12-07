import { prisma } from "../prisma.js";
import { PrismaClientKnownRequestError } from "../generated/prisma/internal/prismaNamespace.ts";

export async function listManualVacanciesByOwner(userId) {
  const vacancies = await prisma.vacancy.findMany({
    where: {
      ownerId: userId,
    },
    orderBy: { firstSeenAt: "desc" },
    include: {
      userVacancies: {
        where: {
          userId: userId,
        },
      },
      company: {
        select: {
          name: true,
        },
      },
    },
  });

  const flat = vacancies.map((vacancy) => {
    const { userVacancies, company, ...vacancyFields } = vacancy;
    const userVacancy = userVacancies[0];

    return {
      ...vacancyFields,
      companyName: company.name ?? null,
      status: userVacancy?.status ?? null,
      note: userVacancy?.note ?? null,
      statusChangedAt: userVacancy?.statusChangedAt ?? null,
      isViewed: userVacancy?.isViewed ?? false,
    };
  });

  return flat;
}

export async function createManualVacancy(
  userId,
  companyId,
  {
    title,
    url,
    city,
    salaryFrom,
    salaryTo,
    currency,
    experience,
    schedule,
    description,
    publishedAt,
  },
) {
  const vacancy = await prisma.vacancy.create({
    data: {
      source: "manual",
      externalId: null,
      ownerId: userId,
      companyId: companyId,
      title: title,
      url: url,
      city: city,
      salaryFrom: salaryFrom,
      salaryTo: salaryTo,
      currency: currency,
      experience: experience,
      schedule: schedule,
      description: description,
      publishedAt: publishedAt,
    },
  });

  return vacancy;
}

export async function findManualVacancy(vacancyId, ownerId) {
  const vacancy = await prisma.vacancy.findFirst({
    where: {
      AND: [{ id: vacancyId }, { ownerId: ownerId }],
    },
  });

  return vacancy;
}

export async function updateManualVacancy(
  vacancyId,
  ownerId,
  {
    companyId,
    title,
    url,
    city,
    salaryFrom,
    salaryTo,
    currency,
    experience,
    schedule,
    description,
    publishedAt,
  },
) {
  try {
    const vacancy = await prisma.vacancy.update({
      where: { id: vacancyId, ownerId: ownerId, source: "manual" },
      data: {
        companyId,
        title,
        url,
        city,
        salaryFrom,
        salaryTo,
        currency,
        experience,
        schedule,
        description,
        publishedAt,
      },
    });
    return vacancy;
  } catch (error) {
    if (
      error instanceof PrismaClientKnownRequestError &&
      error.code == "P2025"
    ) {
      return null;
    }

    const cause = error.meta?.driverAdapterError?.cause;

    if (
      cause?.code == "23514" &&
      cause.originalMessage?.includes("vacancies_salary_range_check")
    ) {
      return {
        error: "salaryFrom must be lower or equal to salaryTo",
      };
    }
    throw error;
  }
}
