require 'minitest/autorun'
require_relative '../app/models/profile'
class ProfileTest < Minitest::Test
  def test_limits
    rows = Array.new(17) { {'note'=>36,'level'=>80,'voice'=>'Caixa','confirmed'=>false} }
    assert Profile.valid?(rows)
    refute Profile.valid?(rows.take(16))
    refute Profile.valid?(nil)
    rows.first['settings'] = {'pan'=>'L10', 'pitch'=>'-2'}
    assert Profile.valid?(rows)
    rows.first['settings']['pitch'] = 'x' * 81
    refute Profile.valid?(rows)
    rows.first.delete('settings')
    rows.first['note'] = 128
    refute Profile.valid?(rows)
  end
end
