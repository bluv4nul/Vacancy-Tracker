import { prisma } from "../prisma.js";
import {
  createSavedSearch,
  listUserSearches,
  deleteSavedSearch,
  updateSavedSearch,
} from "../repositories/searches.js";
import { validateSearchFields } from "../validation.js";

function nullToUndefined(searchFields) {
  Object.keys(searchFields).forEach((key) => {
    if (searchFields[key] === null) {
      searchFields[key] = undefined;
    }
  });
}

export const listSearches = async (req, res) => {
  const userSearches = await listUserSearches(req.userId);

  res.status(200).json(userSearches);
};

export const createSearch = async (req, res) => {
  if (req.body == undefined) {
    res.status(400).json({ error: "Body is required!" });
    return;
  }

  const { ...searchFields } = req.body;

  if (searchFields.name === undefined) {
    res.status(400).json({ error: "Name is required field!" });
    return;
  }

  const validationError = validateSearchFields(searchFields);

  if (validationError) {
    res.status(400).json({ error: `${validationError}` });
    return;
  }

  const search = await createSavedSearch(req.userId, searchFields);

  res.status(201).send(search);
};

export const deleteSearch = async (req, res) => {
  const searchId = Number(req.params.id);

  if (!Number.isInteger(searchId) || searchId <= 0 || searchId > 2147483647) {
    res.status(404);
    res.end();
    return;
  }

  const userId = req.userId;

  const deleted = await deleteSavedSearch(searchId, userId);

  if (deleted.count == 0) {
    res.status(404).send("No data");
    return;
  } else if (deleted.count == 1) {
    res.status(204);
    res.end();
    return;
  }
};

export const updateSearch = async (req, res) => {
  if (req.body == undefined || Array.isArray(req.body)) {
    res.status(400).json({ error: "Body is required!" });
    return;
  }

  const searchId = Number(req.params.id);
  const userId = req.userId;

  if (!Number.isInteger(searchId) || searchId <= 0 || searchId > 2147483647) {
    res.status(404);
    res.end();
    return;
  }

  const { ...searchFields } = req.body;

  nullToUndefined(searchFields);

  const validationError = validateSearchFields(searchFields);

  if (validationError) {
    res.status(400).json({ error: `${validationError}` });
    return;
  }

  if (searchFields.city !== undefined) {
    if (searchFields.city.length == 0) {
      searchFields.city = null;
    }
  }
  if (searchFields.experience !== undefined) {
    if (searchFields.experience.length == 0) {
      searchFields.experience = null;
    }
  }

  const updated = await updateSavedSearch(searchId, userId, searchFields);

  if (updated == null) {
    res.status(404).json({ error: "Not found!" });
    return;
  }

  res.status(200).json(updated);
};
