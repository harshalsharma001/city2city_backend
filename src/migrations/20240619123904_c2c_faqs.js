/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
        .createTable('c2c_faqs', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.string('question', 200).notNullable();
            table.text('answer');
            table.timestamp('created_at').defaultTo(knex.fn.now());
            table.timestamp('updated_at').defaultTo(null);
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropSchema('c2c_faqs');

};