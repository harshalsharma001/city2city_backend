/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('c2c_service_charges', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.tinyint('pay_mode', 4).comment('1.stripe, 2:paypal');
            table.decimal('flat_value', 5, 2).notNullable();
            table.decimal('percent_value', 5, 2).notNullable();
            table.tinyint('is_active', 4).defaultTo(1).comment('0:inactive, 1:active');
            table.datetime('updated_on').defaultTo(knex.fn.now());
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('c2c_service_charges');
};