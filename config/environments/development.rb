Rails.application.configure do
  config.consider_all_requests_local = true
  config.enable_reloading = true
  config.file_watcher = ActiveSupport::FileUpdateChecker
end
