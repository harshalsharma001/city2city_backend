/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema
        .createTable('swiftvan_users', function (table) {
            table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
            table.string('first_name', 50)
            table.string('last_name', 50)
            table.string('email', 150);
            table.string('password', 100);
            table.enum('user_role', ['driver', 'customer']).defaultTo('customer').notNullable().comment('driver, customer');
            table.string('image', 100);
            table.smallint('pass_code',4);
            table.string('dial_code', 10);
            table.string('phone_number', 20);
            table.string('country_code', 10);
            table.boolean('is_block').defaultTo(0).comment('0:no, 1:yes')
            table.string('block_reason', 200).defaultTo(null);
            table.boolean('is_active').defaultTo('1').comment("0:no, 1:yes");
            table.enum('signup_type', ['normal', 'social']).defaultTo('normal').notNullable().comment('normal, social');
            table.string('social_id', 250).defaultTo(null);
            table.enum('social_type', ['google', 'facebook', 'apple']).defaultTo(null).notNullable().comment('google, facebook, apple');
            table.boolean('notification_enable').defaultTo('1').comment("0:no, 1:yes");
           
            table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
            table.datetime('updated_at').defaultTo(null);
            table.boolean('is_deleted').defaultTo('0').comment("0:no, 1:yes");
            table.datetime('deleted_at').defaultTo(null);
            table.datetime('last_login').defaultTo(null);
        }).then(() => {
            // Use raw query to add an index on register_type
            return knex.raw('ALTER TABLE `swiftvan_users` ADD INDEX `idx_user_role` (`user_role`)')
        }).then(() => {
            // Use raw query to add an index on signup_type
            return knex.raw('ALTER TABLE `swiftvan_users` ADD INDEX `idx_signup_type` (`signup_type`)')
        })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.dropSchema('swiftvan_users');
};
