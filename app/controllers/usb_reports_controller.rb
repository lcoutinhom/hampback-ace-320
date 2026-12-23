require "tempfile"
require "time"

class UsbReportsController < ActionController::Base
  protect_from_forgery with: :exception

  def create
    return head :not_found unless Rails.env.development? && ENV['KIT_DIRECTORY']
    results = params.permit(:identity, :discovery, :sample).to_h
    return head :bad_request unless results.size == 3 &&
      results.values.all? { |v| v.is_a?(String) && v.bytesize <= 512 }

    Tempfile.create('usb', ENV.fetch('KIT_DIRECTORY')) do |file|
      file.write(JSON.pretty_generate(time: Time.now.utc.iso8601, results: results))
      file.close
      File.rename(file.path, File.join(ENV.fetch('KIT_DIRECTORY'), 'diagnostico-usb.json'))
    end
    head :created
  rescue SystemCallError
    head :internal_server_error
  end
end
