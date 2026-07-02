const { autoCommit } = require("oracledb");
const { oracledb, getConnection } = require("../utils/db");

class regionsRepository {
  async findAll() {
    let conn;

    try {
      conn = await getConnection();
      const result = await conn.execute(
        `SELECT region_id AS RegionId, region_name AS RegionName FROM regions`,
      );
      return result.rows;
    } finally {
      if (conn) await conn.close();
    }
  }

  async findById(id) {
    let conn;

    try {
      conn = await getConnection();
      const result = await conn.execute(
        `SELECT region_id AS RegionId, region_name AS RegionName 
                FROM regions WHERE region_id = :id`,
        [id],
      );

      return result.rows[0] || null;
    } finally {
      if (conn) await conn.close();
    }
  }

  async create(regionName) {
    let conn;

    try {
      conn = await getConnection();
      const result = await conn.execute(
        `INSERT INTO regions (region_id, region_name) VALUES (regions_seq.NEXTVAL, :regionName)
                RETURNING region_id INTO :id`,
        {
          id: {
            dir: oracledb.BIND_OUT,
            type: oracledb.NUMBER,
          },
          regionName,
        },
        { autoCommit: true },
      );
      return { region_id: result.outBinds.id[0], regionName };
    } finally {
      if (conn) await conn.close();
    }
  }

  async update(id, regionName) {
    let conn;
    try {
      conn = await getConnection();
      const sql = `UPDATE regions 
                SET region_name = :regionName 
                WHERE region_id = :id 
                RETURNING region_id, region_name INTO :out_id, :out_name`;

      const result = await conn.execute(
        sql,
        {
          regionName: regionName,
          id: id,
          out_id: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
          out_name: { type: oracledb.STRING, dir: oracledb.BIND_OUT },
        },
        { autoCommit: true },
      );
      // Jika tidak ada data yg terupdate satupun
      if (result.rowsAffected === 0) return null;
      // Ambil data dari bind out
      return {
        regionId: result.outBinds.out_id[0],
        regionName: result.outBinds.out_name[0],
      };
    } finally {
      if (conn) await conn.close();
    }
  }

  async delete(id){
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(`DELETE FROM regions WHERE region_id = :id`, {id}, {autoCommit: true});
        // Mengembalikan nilai true jika berhasil dihapus, false jika ID tidak ketemu;
        return result.rowsAffected > 0;
    } finally {
        if(conn) await conn.close();
    }
  }
}

module.exports = new regionsRepository();
