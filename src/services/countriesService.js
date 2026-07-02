const countriesRepository = require("../repositories/countriesRepository");

class countriesService {
  async getAllCountries() {
    return await countriesRepository.findAll();
  }

  async getCountryById(id) {
    const country = await countriesRepository.findById(id);

    if (!country) {
      const error = new Error(`Country with ID ${id} not found.`);
      error.statusCode = 404;
      throw error;
    }
    return country;
  }

  async createCountry(countryId, countryName, regionId) {
    if (!countryName) {
      const error = new Error("Country name wajib diisi");
      error.statusCode = 400;
      throw error;
    }

    return await countriesRepository.create(countryId, countryName, regionId);
  }

  async updateCountry(id, data) {
    // 1. Validasi Input Bisnis
    if (!data.countryName || data.countryName.trim() === "") {
      const error = new Error("Nama region tidak boleh kosong!");
      error.statusCode = 400;
      throw error;
    }
    // 2. Eksekusi ke Repository
    const updatedCountry = await countriesRepository.update(
      id, // SK (ID lama)
      data.countryId, // AK (ID baru)
      data.countryName,
    );
    // 3. Jika data tidak ditemukan di DB Oracle
    if (!updatedCountry) {
      const error = new Error(`Region dengan ID ${id} tidak ditemukan`);
      error.statusCode = 401;
      throw error;
    }
    return updatedCountry;
  }

  async deleteCountry(id) {
    const isDeleted = await countriesRepository.delete(id);
    if (!isDeleted) {
      const error = new Error(`Department dengan ID ${id} tidak ditemukan`);
      error.statusCode = 401;
      throw error;
    }
    return true;
  }
}

module.exports = new countriesService();
