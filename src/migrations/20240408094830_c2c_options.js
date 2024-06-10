/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('c2c_options', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.string('option_name', 50).notNullable();
            table.text('option_value');
            table.enum('option_type', ["page", "commission", "lift_time"]).notNullable().comment('page,commission');
            table.datetime('created_at').defaultTo(knex.fn.now());
            table.datetime('updated_at').defaultTo(null);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('c2c_options');
};