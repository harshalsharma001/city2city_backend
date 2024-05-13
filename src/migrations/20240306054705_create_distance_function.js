/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */

exports.up = function (knex) {
    return knex.raw(`DROP FUNCTION IF EXISTS HaversineDistance`)
        .then(() => {
            return knex.raw(`CREATE DEFINER=root@localhost FUNCTION HaversineDistance(lat1 FLOAT, lon1 FLOAT, lat2 FLOAT, lon2 FLOAT) RETURNS float
      NO SQL
         BEGIN
              DECLARE R FLOAT DEFAULT 3959; 
              DECLARE dLat FLOAT;
              DECLARE dLon FLOAT;
              DECLARE a FLOAT;
              DECLARE c FLOAT;

              SET dLat = RADIANS(lat2 - lat1);
              SET dLon = RADIANS(lon2 - lon1);

              SET a = SIN(dLat / 2) * SIN(dLat / 2) +
                      COS(RADIANS(lat1)) * COS(RADIANS(lat2)) * SIN(dLon / 2) * SIN(dLon / 2);
              SET c = 2 * ATAN2(SQRT(a), SQRT(1 - a));

              RETURN R * c;
          END;`)
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.raw(`DROP FUNCTION HaversineDistance`)
};