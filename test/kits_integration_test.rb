ENV['RAILS_ENV'] = 'test'
require_relative '../config/environment'
require 'rails/test_help'

class KitsIntegrationTest < ActionDispatch::IntegrationTest
  test 'render, save, reload and reject invalid maps' do
    host! 'localhost'
    get '/'
    assert_response :success
    assert_select '#pads'
    get '/', as: :json
    assert_response :success
    assert response.parsed_body.fetch('version').present?
    rows = Array.new(17) { {note: 38, level: 75, confirmed: false, voice: 'Teste'} }
    rows.first[:settings] = {pitch: '-2', pan: 'L10'}
    put '/kits/1', params: {name: 'Rock', zones: rows}, as: :json
    assert_response :success
    get '/kits/1', as: :json
    assert_equal 17, response.parsed_body.dig('kit', 'zones').size
    assert_equal '-2', response.parsed_body.dig('kit', 'zones', 0, 'settings', 'pitch')
    put '/kits/1', params: {name: 'Novo', zones: rows.take(1)}, as: :json
    assert_response 422
    assert_equal 'Rock', Kit.find(1).name
  end
end
