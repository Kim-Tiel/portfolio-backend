# Icon buttons for the Actions column of the admin list tables. Each one is a
# real link or button_to form, so behaviour is unchanged; the icon is drawn
# inline (currentColor) and the label lives in title + aria-label so the
# control still has an accessible name.
module AdminActionsHelper
  ACTION_ICONS = {
    view: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
    delete: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>' \
            '<path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/>',
    approve: '<path d="M20 6 9 17l-5-5"/>'
  }.freeze

  def action_icon(name)
    tag.svg(ACTION_ICONS.fetch(name).html_safe,
            class: 'action-icon', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
            'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
            'aria-hidden': 'true', focusable: 'false')
  end

  def view_action(path)
    link_to action_icon(:view), path, class: 'secondary icon-btn', title: 'View', 'aria-label': 'View'
  end

  def edit_action(path)
    link_to action_icon(:edit), path, class: 'secondary icon-btn', title: 'Edit', 'aria-label': 'Edit'
  end

  def approve_action(path)
    button_to path, method: :post, class: 'primary icon-btn', title: 'Approve', 'aria-label': 'Approve',
                    form: { style: 'display:inline' } do
      action_icon(:approve)
    end
  end

  # Delete always goes through the shared confirm modal (confirm_modal.js).
  def delete_action(path, message: 'Are you sure do you want to delete?')
    button_to path, method: :delete, class: 'danger icon-btn', title: 'Delete', 'aria-label': 'Delete',
                    form: { style: 'display:inline',
                            data: { confirm_message: message, confirm_action: 'Delete', confirm_variant: 'danger' } } do
      action_icon(:delete)
    end
  end
end
