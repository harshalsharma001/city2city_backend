/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
        .createTable('c2c_cron_jobs', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.string('name', 50).notNullable();
            table.string('function', 100).notNullable();
            table.string('comment', 250).notNullable();
            table.timestamp('created_at').defaultTo(knex.fn.now());
        })
  
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
  return knex.schema.dropSchema('c2c_cron_jobs');
};
