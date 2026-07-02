const regionsService = require('../services/regionsService');

class regionsController{
    async findAll(req,res,next){
        try {
            const data = await regionsService.getAllRegions();

            return res.success("Fetch all data regions ",data);
        } catch (error) {
            next(error);
        }
    }

    async findById(req,res,next){
        try {
            const { id } = req.params;
            const data = await regionsService.getRegionsById(id);
            
            return res.success("Regions retrieved successfully ",data);
        } catch (error) {
            next(error);
        }
    }

    async create(req,res,next){
        try {
            const { regionName } = req.body;
            const data = await regionsService.createRegions(regionName);
            
            return res.success("Region created successfully ",data);
        } catch (error) {
            next(error)
        }
    }

    async update(req,res,next){
        try {
            const {id} = req.params;
            const data = await regionsService.updateRegion(id, req.body);

            return res.success("Region berhasil diupdate ", data)

        } catch (error) {
            next(error)
        }
    }

    async delete(req,res,next){
        try {
            const {id} = req.params;
            const data = await regionsService.deleteRegion(id);

            return res.success("Region deleted succesfully ", data);
        } catch (error) {
            next(error);
        }
    }

}

module.exports = new regionsController();