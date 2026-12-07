import {
  listManualVacanciesByOwner,
  createManualVacancy,
  findManualVacancy,
  updateManualVacancy,
} from "../repositories/vacancies.js";
import { findOrCreateManualCompany } from "../repositories/companies.js";
import {
  insertOrUpdateUserVacancy,
  listStatuses,
} from "../repositories/userVacancies.js";
import {
  validateVacancyCompanyName,
  validateVacancyTitle,
  validateVacancyUrl,
  validateVacancyPublishedAt,
  validateVacancyCurrency,
  validateVacancySalary,
  validateOptionalVacancyTextFields,
} from "../validation.js";

export const listVacancies = async (req, res) => {
  const vacancies = await listManualVacanciesByOwner(req.userId);
  res.json(vacancies);
};

export const createVacancy = async (req, res) => {
  if (req.body == undefined || Array.isArray(req.body)) {
    res.status(400).json({ error: "Body is required!" });
    return;
  }

  const { companyName, ...vacancyFields } = req.body;
  if (!vacancyFields.title || !vacancyFields.url || !companyName) {
    res.status(400).json({
      error: "Fields: companyName, title and url are required. Try again.",
    });
    return;
  }

  const companyNameValidation = validateVacancyCompanyName(companyName);
  if (companyNameValidation) {
    res.status(400).json({ error: companyNameValidation });
    return;
  }

  const titleValidation = validateVacancyTitle(vacancyFields.title);
  if (titleValidation) {
    res.status(400).json({ error: titleValidation });
    return;
  }

  const urlValidation = validateVacancyUrl(vacancyFields.url);
  if (urlValidation) {
    res.status(400).json({ error: urlValidation });
    return;
  }

  const publishedAtValidation = validateVacancyPublishedAt(
    vacancyFields.publishedAt,
  );
  if (publishedAtValidation) {
    res.status(400).json({ error: publishedAtValidation });
    return;
  }
  if (typeof vacancyFields.publishedAt == "string") {
    vacancyFields.publishedAt = new Date(vacancyFields.publishedAt);
  }

  const currencyValidation = validateVacancyCurrency(vacancyFields.currency);
  if (currencyValidation) {
    res.status(400).json({ error: currencyValidation });
    return;
  }
  if (typeof vacancyFields.currency == "string") {
    vacancyFields.currency = vacancyFields.currency.toUpperCase();
  }

  const salaryValidation = validateVacancySalary(
    vacancyFields.salaryFrom,
    vacancyFields.salaryTo,
  );
  if (salaryValidation) {
    res.status(400).json({ error: salaryValidation });
    return;
  }

  const optionalTextFieldsValidation =
    validateOptionalVacancyTextFields(vacancyFields);
  if (optionalTextFieldsValidation) {
    res.status(400).json({ error: optionalTextFieldsValidation });
    return;
  }

  const company = await findOrCreateManualCompany(companyName);
  const vacancy = await createManualVacancy(
    req.userId,
    company.id,
    vacancyFields,
  );
  res.status(201).json(vacancy);
};

export const updateUserVacancy = async (req, res) => {
  if (req.body == undefined || Array.isArray(req.body)) {
    res.status(400).json({ error: "Body is required!" });
    return;
  }
  const vacancyId = Number(req.params.id);

  if (vacancyId % 1 != 0 || vacancyId <= 0 || vacancyId >= 2147483648) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const userId = req.userId;
  const { status, note, isViewed } = req.body;

  if (status == null && note == null && isViewed == null) {
    res
      .status(400)
      .json({ error: "At least one field is required (status/note/isViewed)" });
    return;
  }

  const statuses = listStatuses();
  if (
    (status != null && !statuses.includes(status)) ||
    (note != null && typeof note != "string") ||
    (isViewed != null && typeof isViewed != "boolean")
  ) {
    res.status(400).json({ error: "Invalid fields." });
    return;
  }

  if (!(await findManualVacancy(vacancyId, userId))) {
    res.status(404).json({ error: "No vacancy." });
    return;
  }

  res.status(200).json(
    await insertOrUpdateUserVacancy(userId, vacancyId, {
      status,
      note,
      isViewed,
    }),
  );
};

export const updateVacancyDetails = async (req, res) => {
  if (req.body == undefined || Array.isArray(req.body)) {
    res.status(400).json({ error: "Body is required!" });
    return;
  }
  const vacancyId = Number(req.params.id);

  if (vacancyId % 1 != 0 || vacancyId <= 0 || vacancyId >= 2147483648) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  const userId = req.userId;
  const { ...vacancyFields } = req.body;

  const vacancy = await findManualVacancy(vacancyId, userId);

  if (!vacancy) {
    res.status(404).json({ error: "Not found!" });
    return;
  }

  const companyNameValidation = validateVacancyCompanyName(
    vacancyFields.companyName,
  );
  if (companyNameValidation) {
    res.status(400).json({ error: companyNameValidation });
    return;
  }

  const titleValidation = validateVacancyTitle(vacancyFields.title);
  if (titleValidation) {
    res.status(400).json({ error: titleValidation });
    return;
  }

  const urlValidation = validateVacancyUrl(vacancyFields.url);
  if (urlValidation) {
    res.status(400).json({ error: urlValidation });
    return;
  }

  const publishedAtValidation = validateVacancyPublishedAt(
    vacancyFields.publishedAt,
  );
  if (publishedAtValidation) {
    res.status(400).json({ error: publishedAtValidation });
    return;
  }
  if (typeof vacancyFields.publishedAt == "string") {
    vacancyFields.publishedAt = new Date(vacancyFields.publishedAt);
  }

  const currencyValidation = validateVacancyCurrency(vacancyFields.currency);
  if (currencyValidation) {
    res.status(400).json({ error: currencyValidation });
    return;
  }
  if (typeof vacancyFields.currency == "string") {
    vacancyFields.currency = vacancyFields.currency.toUpperCase();
  }

  const salaryValidation = validateVacancySalary(
    vacancyFields.salaryFrom === undefined
      ? vacancy.salaryFrom
      : vacancyFields.salaryFrom,
    vacancyFields.salaryTo === undefined
      ? vacancy.salaryTo
      : vacancyFields.salaryTo,
  );
  if (salaryValidation) {
    res.status(400).json({ error: salaryValidation });
    return;
  }

  const optionalTextFieldsValidation =
    validateOptionalVacancyTextFields(vacancyFields);
  if (optionalTextFieldsValidation) {
    res.status(400).json({ error: optionalTextFieldsValidation });
    return;
  }

  if (vacancyFields.companyName != undefined) {
    var companyId = (await findOrCreateManualCompany(vacancyFields.companyName))
      .id;
  }

  const updatedVacancy = await updateManualVacancy(vacancyId, userId, {
    companyId: companyId,
    title: vacancyFields.title,
    url: vacancyFields.url,
    city: vacancyFields.city,
    experience: vacancyFields.experience,
    schedule: vacancyFields.schedule,
    description: vacancyFields.description,
    publishedAt: vacancyFields.publishedAt,
    currency: vacancyFields.currency,
    salaryFrom: vacancyFields.salaryFrom,
    salaryTo: vacancyFields.salaryTo,
  });

  if (updatedVacancy == null) {
    res.status(404).json({ error: "Not found!" });
    return;
  }

  if (updatedVacancy.error != undefined) {
    res.status(400).json({ error: updatedVacancy.error });
    return;
  }

  res.status(200).json(updatedVacancy);
};
