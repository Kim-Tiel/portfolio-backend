require 'rails_helper'

RSpec.describe AdminActionsHelper, type: :helper do
  it 'renders view and edit as icon links with an accessible name' do
    view = helper.view_action('/admin/projects/1')
    edit = helper.edit_action('/admin/projects/1/edit')

    expect(view).to include('href="/admin/projects/1"', 'aria-label="View"', 'title="View"', 'icon-btn', '<svg')
    expect(edit).to include('href="/admin/projects/1/edit"', 'aria-label="Edit"', 'title="Edit"', '<svg')
  end

  it 'hides the glyph itself from screen readers' do
    expect(helper.action_icon(:view)).to include('aria-hidden="true"')
  end

  it 'renders delete as a DELETE form that still opens the confirm modal' do
    html = helper.delete_action('/admin/projects/1')

    expect(html).to include('name="_method" value="delete"')
    expect(html).to include('data-confirm-message="Are you sure do you want to delete?"')
    expect(html).to include('data-confirm-action="Delete"', 'data-confirm-variant="danger"')
    expect(html).to include('aria-label="Delete"', 'icon-btn')
  end

  it 'lets the caller change the confirm message' do
    html = helper.delete_action('/admin/contact_messages/1', message: 'Remove this message?')

    expect(html).to include('data-confirm-message="Remove this message?"')
  end

  it 'renders approve as a POST button' do
    html = helper.approve_action('/admin/memory_log_entries/1/approve')

    expect(html).to include('action="/admin/memory_log_entries/1/approve"', 'aria-label="Approve"')
  end
end
