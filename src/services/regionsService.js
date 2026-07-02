const regionsRepository = require('../repositories/regionsRepository');

class regionsService{
    async getAllRegions(){
        return await regionsRepository.findAll();
    }

    async getRegionsById(id){
        const region = await regionsRepository.findById(id);
        
        if(!region){
            const error = new Error(`Regions with ID ${id} not found.`);
            error.statusCode = 404;
            throw error;
        }
        return region;
    }

    async createRegions(region_name){
        // VALIDASI: departmentname ga boleh kosong dan max length 50 karakter
            if (!region_name) {
              const error = new Error("Nama region wajib diisi");
              error.statusCode = 400;
              throw error;
            }
            if (region_name.length > 50) {
              const error = new Error(
                "Department length name too long! Max 50character.",
              );
              error.statusCode = 400;
              throw error;
            }
            return await regionsRepository.create(region_name);
    }

    async updateRegion(id, data){
        // 1. Validasi Input Bisnis
            if (!data.regionName || data.regionName.trim() === "") {
              const error = new Error("Nama region tidak boleh kosong!");
              error.statusCode = 400;
              throw error;
            }
            // 2. Eksekusi ke Repository
            const updatedRegion = await regionsRepository.update(
              id,
              data.regionName,
            );
            // 3. Jika data tidak ditemukan di DB Oracle
            if (!updatedRegion) {
              const error = new Error(`Region dengan ID ${id} tidak ditemukan`);
              error.statusCode = 401;
              throw error;
            }
            return updatedRegion;
    }

    async deleteRegion(id){
        const isDeleted = await regionsRepository.delete(id);
        if (!isDeleted) {
            const error = new Error(`Department dengan ID ${id} tidak ditemukan`);
            error.statusCode = 401;
            throw error;
        }
        return true;
    }

}

module.exports = new regionsService();