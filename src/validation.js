import isUrlHttp from "is-url-http";
import validator from "validator";

import { listModes } from "./repositories/searches.js";

export function validateVacancyTitle(title) {
  if (title !== undefined) {
    if (typeof title != "string") {
      return "title must be string!";
    }
    if (title.trim().length <= 0) {
      return "title must not be empty!";
    }
  }
  return false;
}

export function validateVacancyUrl(url) {
  if (url !== undefined) {
    if (
      typeof url != "string" ||
      (!url.startsWith("http://") && !url.startsWith("https://")) ||
      !isUrlHttp(url)
    ) {
      return "url must be valid!";
    }
  }
  return false;
}

export function validateVacancyCity(city) {
  if (city !== undefined) {
    if (typeof city != "string" && city != null) {
      return "city must be string or null!";
    }
  }
  return false;
}

export function validateSearchFields(searchFields) {
  if (searchFields.name !== undefined) {
    if (
      typeof searchFields.name != "string" ||
      searchFields.name.trim().length == 0
    ) {
      return "Name must be string, not empty!";
    }
  }

  if (searchFields.excludeWords !== undefined) {
    if (!Array.isArray(searchFields.excludeWords)) {
      return "Exclude words must be an array!";
    }
    if (!searchFields.excludeWords.every((elem) => typeof elem == "string")) {
      return "Include and exclude words must be all string!";
    }
  }

  if (searchFields.includeWords !== undefined) {
    if (!Array.isArray(searchFields.includeWords)) {
      return "Include words must be an array!";
    }

    if (!searchFields.includeWords.every((elem) => typeof elem == "string")) {
      return "Include and exclude words must be all string!";
    }
  }

  if (searchFields.mode !== undefined) {
    const modes = listModes();
    if (!modes.includes(searchFields.mode)) {
      return "Search mode should be all_words or any_word!";
    }
  }

  if (searchFields.isActive !== undefined) {
    if (typeof searchFields.isActive != "boolean") {
      return "isActive must be boolean!";
    }
  }

  if (searchFields.city != undefined || searchFields.experience != undefined) {
    if (
      (typeof searchFields.city != "string" && searchFields.city != null) ||
      (typeof searchFields.experience != "string" &&
        searchFields.experience != null)
    ) {
      return "City and experience must be string or null. ";
    }

    return false;
  }
}

export function validateCreateVacancyFields(companyName, vacancyFields) {
  if (companyName !== undefined) {
    if (typeof companyName != "string") {
      return "CompanyName must be string!";
    }
    if (companyName.trim().length <= 0) {
      return "CompanyName must not be empty!";
    }
  }

  if (vacancyFields.experience !== undefined) {
    if (
      typeof vacancyFields.experience != "string" &&
      vacancyFields.experience != null
    ) {
      return "experience must be string or null!";
    }
  }

  if (vacancyFields.schedule !== undefined) {
    if (
      typeof vacancyFields.schedule != "string" &&
      vacancyFields.schedule != null
    ) {
      return "schedule must be string or null!";
    }
  }

  if (vacancyFields.description !== undefined) {
    if (
      typeof vacancyFields.description != "string" &&
      vacancyFields.description != null
    ) {
      return "description must be string or null!";
    }
  }

  if (vacancyFields.salaryFrom != null) {
    if (
      !Number.isInteger(vacancyFields.salaryFrom) ||
      vacancyFields.salaryFrom > 2147483647 ||
      vacancyFields.salaryFrom < 0
    ) {
      return "SalaryFrom must be from 0 to 2147483647";
    }
  }

  if (vacancyFields.salaryTo != null) {
    if (
      !Number.isInteger(vacancyFields.salaryTo) ||
      vacancyFields.salaryTo > 2147483647 ||
      vacancyFields.salaryTo < 0
    ) {
      return "salaryTo must be from 0 to 2147483647";
    }
  }

  if (vacancyFields.salaryTo != null && vacancyFields.salaryFrom != null) {
    if (vacancyFields.salaryFrom > vacancyFields.salaryTo) {
      return "salaryFrom must be lower or equal to salaryTo";
    }
  }

  if (vacancyFields.currency != null) {
    if (
      typeof vacancyFields.currency != "string" ||
      !validator.isISO4217(vacancyFields.currency)
    ) {
      return "currency must be 3-signed string (RUB/EUR/USD)";
    }
    vacancyFields.currency = vacancyFields.currency.toUpperCase();
  }

  if (vacancyFields.publishedAt != null) {
    if (
      typeof vacancyFields.publishedAt != "string" ||
      !validator.isISO8601(vacancyFields.publishedAt, { strict: true }) ||
      !validator.isRFC3339(vacancyFields.publishedAt)
    ) {
      return "publishedAt must be valid date or null";
    }

    vacancyFields.publishedAt = new Date(vacancyFields.publishedAt);
  }

  return false;
}
