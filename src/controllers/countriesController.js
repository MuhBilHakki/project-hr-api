const countriesService = require("../services/countriesService");

class countriesController {
  async findAll(req, res, next) {
    try {
      const data = await countriesService.getAllCountries();

      return res.success("Fetch all data countries ", data);
    } catch (error) {
      next(error);
    }
  }

  async findById(req, res, next) {
    try {
      const { id } = req.params;
      const data = await countriesService.getCountryById(id);

      return res.success("Countries retrieved successfully ", data);
    } catch (error) {
      next(error);
    }
  }

  async create(req, res, next) {
    try {
      const { countryId, countryName, regionId } = req.body;

      const data = await countriesService.createCountry(
        countryId,
        countryName,
        regionId,
      );

      return res.success("Country created successfully", data);
    } catch (error) {
      next(error);
    }
  }

  async update(req, res, next) {
    try {
      const { id } = req.params;
      const data = await countriesService.updateCountry(id, req.body);

      return res.success("Country berhasil diupdate ", data);
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const data = await countriesService.deleteCountry(id);

      return res.success("Country deleted succesfully ", data);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new countriesController();
