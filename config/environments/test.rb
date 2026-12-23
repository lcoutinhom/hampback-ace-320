Rails.application.configure do
  config.action_controller.allow_forgery_protection = false
  config.secret_key_base = 'test-only-' * 12
end
