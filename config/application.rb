require_relative "boot"
require "rails"
require "active_record/railtie"
require "action_controller/railtie"
require "action_view/railtie"
require "rails/test_unit/railtie"
Bundler.require(*Rails.groups)

module Hammpback
  class Application < Rails::Application
    config.load_defaults 8.1
    config.eager_load = false
    config.hosts = ["localhost", "127.0.0.1"]
    config.logger = ActiveSupport::Logger.new(STDOUT)
  end
end
