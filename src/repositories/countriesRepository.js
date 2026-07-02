const { autoCommit } = require("oracledb");
const { oracledb, getConnection } = require("../utils/db");

class countriesRepository {
  async findAll() {
    let conn;
    try {
      conn = await getConnection();
      const result = await conn.execute(
        `SELECT country_id AS CountryId, country_name AS CountryName FROM countries`,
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
        `SELECT country_id AS CountryId, country_name AS CountryName 
                FROM countries WHERE country_id = :id`,
        [id],
      );

      return result.rows[0] || null;
    } finally {
      if (conn) await conn.close();
    }
  }

  async create(countryId, countryName, regionId) {
    let conn;

    try {
      conn = await getConnection();

      const result = await conn.execute(
        `
            INSERT INTO countries
            (country_id, country_name, region_id)
            VALUES
            (:countryId, :countryName, :regionId)
            RETURNING country_id, country_name, region_id
            INTO :out_id, :out_name, :out_region
            `,
        {
          countryId,
          countryName,
          regionId,
          out_id: {
            dir: oracledb.BIND_OUT,
            type: oracledb.STRING,
          },

          out_name: {
            dir: oracledb.BIND_OUT,
            type: oracledb.STRING,
          },

          out_region: {
            dir: oracledb.BIND_OUT,
            type: oracledb.NUMBER,
          },
        },
        { autoCommit: true },
      );

      return {
        countryId: result.outBinds.out_id[0],
        countryName: result.outBinds.out_name[0],
        regionId: result.outBinds.out_region[0],
      };
    } finally {
      if (conn) await conn.close();
    }
  }

  async update(oldCountryId, newCountryId, countryName) {
    let conn;
    try {
      conn = await getConnection();
      const sql = `UPDATE countries 
                SET country_id = :newCountryId,
                country_name = :countryName 
                WHERE country_id = :oldCountryId 
                RETURNING country_id, country_name INTO :out_id, :out_name`;

      const result = await conn.execute(
        sql,
        {
          oldCountryId,
          newCountryId,
          countryName,
          out_id: { type: oracledb.STRING, dir: oracledb.BIND_OUT },
          out_name: { type: oracledb.STRING, dir: oracledb.BIND_OUT },
        },
        { autoCommit: true },
      );
      // Jika tidak ada data yg terupdate satupun
      if (result.rowsAffected === 0) return null;
      // Ambil data dari bind out
      return {
        countryId: result.outBinds.out_id[0],
        countryName: result.outBinds.out_name[0],
      };
    } finally {
      if (conn) await conn.close();
    }
  }

  async delete(id) {
    let conn;
    try {
      conn = await getConnection();
      const result = await conn.execute(
        `DELETE FROM countries WHERE country_id = :id`,
        { id },
        { autoCommit: true },
      );
      // Mengembalikan nilai true jika berhasil dihapus, false jika ID tidak ketemu;
      return result.rowsAffected > 0;
    } finally {
      if (conn) await conn.close();
    }
  }
}

module.exports = new countriesRepository();
