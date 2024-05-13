/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {

    return knex.schema
        .createTable('c2c_master_data', function (table) {
            table.specificType('id', 'int(10) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.enum('data_ref_key', ['colours', 'property_types', 'helpers', 'floors', 'B2B', 'weight_units', 'dimension_units']).notNullable().comment('colours,property_types,helpers,floors,B2B,weight_units, dimension_units');
            table.string('value_name', 200).notNullable();
            table.string('value_code', 50).defaultTo(null);
            table.boolean('is_active').defaultTo(1).comment("1: yes, 0: no");
            table.timestamp('created_at').defaultTo(knex.fn.now());
            table.timestamp('updated_at').defaultTo(null);
        })

};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('c2c_master_data');

};
