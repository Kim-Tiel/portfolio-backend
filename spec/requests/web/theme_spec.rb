require 'rails_helper'

RSpec.describe 'Admin light/dark theme', type: :request do
  let(:admin) { create(:admin) }

  def expect_theme_wiring
    expect(response.body).to match(%r{<script src="/assets/theme[^"]*\.js"})
    expect(response.body).to include('data-theme-toggle')
  end

  it 'adds the theme script and toggle to the admin layout' do
    sign_in_as(admin)

    get '/dashboard'

    expect(response).to have_http_status(:ok)
    expect_theme_wiring
  end

  it 'adds them to the login page' do
    get '/login'

    expect(response).to have_http_status(:ok)
    expect_theme_wiring
  end

  it 'adds them to the forgot-password page' do
    get '/forgot_password'

    expect(response).to have_http_status(:ok)
    expect_theme_wiring
  end

  it 'loads the theme script before the page body so there is no flash of the wrong theme' do
    get '/login'

    expect(response.body.index('assets/theme')).to be < response.body.index('<body>')
  end
end
