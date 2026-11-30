<?php

namespace App\Http\Controllers\WebsiteManagement;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\WebsiteNavItem;
use Illuminate\Http\Request;
use Inertia\Inertia;

class WebsiteNavigationController extends Controller
{
    public function index()
    {
        $items = WebsiteNavItem::orderBy('location')
            ->orderBy('display_order')
            ->orderBy('id')
            ->get();

        return Inertia::render('WebsiteManagement/Navigation', [
            'items' => $items,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'location' => ['required', 'in:header,footer_quick,footer_services'],
            'label' => ['required', 'string', 'max:100'],
            'url' => ['required', 'string', 'max:255'],
            'open_in_new_tab' => ['boolean'],
            'is_active' => ['boolean'],
            'display_order' => ['integer', 'min:0'],
        ]);

        $item = WebsiteNavItem::create($validated);
        AuditLog::log('create', 'website_navigation', $item->id, "Added navigation item: {$item->label}");

        return back()->with('success', 'Navigation link added.');
    }

    public function update(Request $request, WebsiteNavItem $navItem)
    {
        $validated = $request->validate([
            'location' => ['required', 'in:header,footer_quick,footer_services'],
            'label' => ['required', 'string', 'max:100'],
            'url' => ['required', 'string', 'max:255'],
            'open_in_new_tab' => ['boolean'],
            'is_active' => ['boolean'],
            'display_order' => ['integer', 'min:0'],
        ]);

        $navItem->update($validated);
        AuditLog::log('update', 'website_navigation', $navItem->id, "Updated navigation item: {$navItem->label}");

        return back()->with('success', 'Navigation link updated.');
    }

    public function reorder(Request $request, WebsiteNavItem $navItem)
    {
        $direction = $request->input('direction'); // 'up' or 'down'

        $sibling = WebsiteNavItem::where('location', $navItem->location)
            ->when($direction === 'up', fn($q) => $q->where('display_order', '<', $navItem->display_order)->orderByDesc('display_order'))
            ->when($direction === 'down', fn($q) => $q->where('display_order', '>', $navItem->display_order)->orderBy('display_order'))
            ->first();

        if ($sibling) {
            [$navItem->display_order, $sibling->display_order] = [$sibling->display_order, $navItem->display_order];
            $navItem->save();
            $sibling->save();
            AuditLog::log('update', 'website_navigation', $navItem->id, "Reordered navigation item: {$navItem->label} ({$direction})");
        }

        return back()->with('success', 'Order updated.');
    }

    public function destroy(WebsiteNavItem $navItem)
    {
        $label = $navItem->label;
        $navItem->delete();
        AuditLog::log('delete', 'website_navigation', null, "Deleted navigation item: {$label}");

        return back()->with('success', 'Navigation link removed.');
    }
}
