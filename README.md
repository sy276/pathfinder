# Pathfinder

A client-side web application for visualizing Workday business object relationships, finding traversal paths, and generating **LRV + ESI** and **ARI** calculated field definitions.

## Overview

Workday stores data in business objects, each defined by fields and populated with instances. Instance fields link one business object to another, forming a directed graph where business objects are nodes and those fields are edges. For example, the **Supplier Created By** field on **Supplier** links to **Worker**, allowing a Supplier report to traverse to Worker and retrieve fields such as **Employee ID**.

When the path between a source and target business object spans multiple hops, Pathfinder identifies traversal routes (shortest first), lists the underlying field combinations, and generates the corresponding calculated field definitions. It also provides interactive graph and matrix views to inspect relationships between selected objects.

## Setup

To use Pathfinder, you must have the object relationships file ready. For a quick start, download the sample file `sample_input_v2.zip` from the [Workday Community post](https://collaborate.workday.com/t5/tkb/articleprintpage/tkb-id/CNS_GEN/article-id/12659) (sufficient for most use cases).

### Download Object Relationships from Your Tenant

**Data sources:** Four Advanced reports, each with an Instance ID column for every object and relationship.

| Report | Data source | Captures |
| --- | --- | --- |
| Business Objects | Business Objects | BO, Instance ID, Class |
| Fields | All Fields | Field, Instance ID, Description, Field Type, Authorized Usage, Field Source, Do Not Use, BO, RBO |
| Classes | Classes | Class, Instance ID, Superclasses, Class Fields |
| Data Sources | All Data Sources | Data Source, Instance ID, BO, Fields |

Extract the object relationships using these reports and generate a JSON file (`.json`, gzip-compressed `.json.gz`, or packaged in a `.zip` archive) conforming to the following specification:

```json
{
  "bo": [
    {
      "id": "<string>",
      "name": "<string>",
      "field": [
        {
          "id": "<string>",
          "rbo": "<string>"
        }
      ]
    }
  ],
  "field": [
    {
      "id": "<string>",
      "name": "<string>",
      "type": "<string>",
      "desc": "<string>",
      "origin": "<string>",
      "source": "<string>",
      "dnu": false,
      "usage": ["<string>"]
    }
  ]
}
```

* **`bo`** *(array, required)*: List of business objects.
  * `id` *(string, required)*: Business object Instance ID.
  * `name` *(string, required)*: Business object name.
  * `field` *(array, optional)*: Relationship links belonging to this business object. Each entry requires `id` (field Instance ID) and `rbo` (related business object Instance ID).
* **`field`** *(array, required)*: List of field definitions referenced by `bo[].field[].id`.
  * `id` *(string, required)*: Field Instance ID.
  * `name` *(string, required)*: Field name.
  * `type` *(string, optional)*: Field type (`Single Instance`, `Multi-Instance`, or `Self-Referencing`).
  * `desc` *(string, optional)*: Field description.
  * `origin` *(string, optional)*: Field origin (for example, `All Fields`).
  * `source` *(string, optional)*: Field source (for example, `Workday Delivered`).
  * `dnu` *(boolean, optional)*: Do Not Use flag (`true` or `false`).
  * `usage` *(array of strings, optional)*: Authorized usage areas.

For more guidance, read [this comment on Workday Community](https://collaborate.workday.com/t5/tkb/articleprintpage/tkb-id/CNS_GEN/article-id/12659/comment-id/12744).

### Run the Application

Open the hosted application at [https://sy276.github.io/pathfinder/pathfinder.html](https://sy276.github.io/pathfinder/pathfinder.html). The hosted version stays current with the latest updates and can be installed as a standalone app in supported browsers.

All files are parsed and stored locally in your browser and are never uploaded.

## User Guide

### Files
* Add one or more `.json.gz`, `.json`, or `.zip` input files by clicking **Choose files** or dragging and dropping them onto the page.
* Loaded files and session state are saved in your browser across refreshes. Use the **Files** menu in the top bar to add files or remove individual or all loaded files.
* Unusable files, skipped rows, and unmatched links are summarized in a load report.

### Graph and Layouts
* On initial load, the 3 most connected business objects are added to the canvas. Objects sharing a name are automatically numbered (for example, `Supplier (1)`) and displayed with their Instance IDs.
* Switch layouts from the bottom dock:
  * **Ring:** Places objects on a circle with curved links bundled through the center.
  * **Matrix:** Displays a grid of all on-graph object pairs with split cells showing directional field counts (Row → Column and Column → Row).
  * **Spread:** Arranges objects freely using a force-directed layout to minimize link crossings.
* In **Ring** and **Spread** views, drag objects to reposition them, pan and zoom freely, or use **Tidy and fit** to re-arrange and fit the graph to the screen. Use **Clear graph** to empty the canvas.
* Click an object (or a Matrix header) to inspect its outgoing links, incoming links, and self-referencing fields, add or remove linked objects, or set it as a path **Source** or **Target**.
* Click a link (or a split cell in Matrix view) to list the connecting fields, including Instance IDs, type tags (`Single`, `Multi`, `Self`), and descriptions. Click **More** on any field to view its full metadata and associated business objects.

### Search and Filters
* Use the top search bar (shortcut: `/`) to search both **Business objects** and **Fields** by name in collapsible result sections. Search tolerates typos and initials.
  * **Business objects:** **Add**, **Locate**, or **Remove** objects on the graph.
  * **Fields:** **Open** the field details panel to inspect its metadata and add or remove its associated **Business objects** and **Related business objects** on the graph.
* Click **ab** inside any search or filter input to toggle exact match (whole words, in order).

### Finding Paths and Calculated Fields
1. Click **Find paths** and select a **Source** and **Target** business object. Set **Max depth** (defaults to `3`; leave blank for no limit) and click **Find paths**.
2. Results are listed shortest first and can be filtered by object name. Searches pause at 5,000 paths to remain responsive; click **Keep searching** to continue.
3. On any path, click **Show on graph** to plot and highlight the route, or click **Field paths** to view all field combinations connecting the objects along that path.
4. Filter field combinations as needed, then click **Calculated fields** on a combination to generate step-by-step **LRV + ESI** or **ARI** definitions. Replace values shown in braces (`{...}`) with your tenant-specific conditions, sort fields, or return fields, and use **Copy** or **Copy all** to copy the definitions.

### Settings
* Open **Settings** to control which fields Pathfinder includes across the graph, links, paths, and calculated fields:
  * **Include Do Not Use fields** (disabled by default)
  * **Source** (defaults to `Workday Delivered` when present)
  * **Origin** (defaults to `All Fields` when present)
  * **Usage** (defaults to standard reporting and calculation usages when present)
* Click **Apply** to rebuild the graph with the updated filters, or **Reset to default** to restore defaults.

## Limitations

Workday report data sources do not expose every object-to-object or object-to-field relationship. Some relationships present in the extracted metadata may not function in all Workday reporting or calculated field contexts. Treat generated paths and calculated field definitions as a starting point and verify them in your tenant.

## Third-Party Software
Pathfinder uses [D3.js](https://d3js.org/) (ISC license), loaded from jsDelivr.