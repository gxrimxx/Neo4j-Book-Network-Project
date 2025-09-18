document.querySelector(`#query-btn`).addEventListener(`click`, () => {
  fetch(`/graph?cypher=${encodeURIComponent(document.querySelector(`#cypher-query`).value)}`)
    .then(res => res.json())
    .then(data => {
      const svg = d3.select(`svg`),
            width = window.innerWidth,
            height = window.innerHeight;

      // Clear SVG stage from previous query (if any)
      svg.selectAll(`*`).remove();

      // Tooltip div
      const tooltip = d3.select("body")
        .append("div")
        .attr("class", "tooltip")
        .style("position", "absolute")
        .style("padding", "6px 10px")
        .style("background", "rgba(0,0,0,0.8)")
        .style("color", "#fff")
        .style("border-radius", "4px")
        .style("font-size", "0.85rem")
        .style("pointer-events", "none")
        .style("opacity", 0);

      // group container for zoom & pan transform
      const container = svg.append("g");

      svg.call(
        d3.zoom()
          .scaleExtent([0.1, 5]) // zoom limits
          .on("zoom", event => {
            container.attr("transform", event.transform);
          })
      );

      // Create d3.js simulation with several forces
      const simulation = d3.forceSimulation(data.nodes)
        .force(`link`, d3.forceLink(data.links).id(d => d.id).distance(150))
        .force(`charge`, d3.forceManyBody().strength(-300))  // slightly weaker repulsion for better clustering
        .force(`center`, d3.forceCenter(width / 2, height / 2))
        .force(`collide`, d3.forceCollide(30));
      
        // Create relationships (edges)
      const link = container.append(`g`)
        .attr("stroke", "#999")
        .attr("stroke-opacity", 0.6)
        .selectAll(`line`)
        .data(data.links)
        .join(`line`)
        .attr(`stroke-width`, 2);

      // Create nodes (vertices)
      const node = container.append(`g`)
        .selectAll(`circle`)
        .data(data.nodes)
        .join(`circle`)
        .attr(`r`, 20)
        .attr("class", d => d.label)  // for CSS fill
        .on("mouseover", (event, d) => {
          let content = "";
          if (d.label === 'Book') {
            const title = d.properties.name || d.properties.title || "N/A";
            const rating = d.properties.average_rating || "N/A";
            const author = d.properties.authors || d.properties.author || "Unknown";
            content = `<strong>Book:</strong> ${title}<br/>` +
                      `<strong>Author(s):</strong> ${author}<br/>` +
                      `<strong>Rating:</strong> ${rating}`;
          } else if (d.label === 'Author') {
            content = `<strong>Author:</strong> ${d.properties.name || "N/A"}`;
          } else if (d.label === 'User') {
            const uid = d.properties?.user_id || d.properties?.userID || d.properties?.id;
            content = `<strong>User:</strong> ${typeof uid === 'object' && uid?.low !== undefined ? uid.low : uid}`;
          } else if (d.label === 'Tag') {
            content = `<strong>Tag:</strong> ${d.properties.name || "N/A"}`;
          }
          tooltip.html(content)
                 .style("opacity", 1);
        })
        .on("mousemove", (event) => {
          tooltip.style("left", (event.pageX + 10) + "px")
                 .style("top", (event.pageY - 20) + "px");
        })
        .on("mouseout", () => {
          tooltip.style("opacity", 0);
        })
        .call(drag(simulation));

      // Add labels to nodes
      const label = container.append(`g`)
        .selectAll(`text`)
        .data(data.nodes)
        .join(`text`)
        .text(d => {
          if (d.label === 'Book') {
            const fullTitle = d.properties && (d.properties.name || d.properties.title || "Book");
            return fullTitle.length > 25 ? fullTitle.slice(0, 22) + '...' : fullTitle;
          }
          if (d.label === 'Author') return d.properties?.name || 'Author';
          if (d.label === 'User') {
            const uid = d.properties?.user_id || d.properties?.userID || d.properties?.id;
            if (typeof uid === 'object' && uid?.low !== undefined) return uid.low;
            return uid || 'User';
          }
          if (d.label === 'Tag') return d.properties?.name || 'Tag';
          return d.label;
        })
        .attr(`dx`, 25)
        .attr(`dy`, `.35em`)
        .style("font-size", "0.9rem")
        .style("pointer-events", "none")
        .style("font-family", "'Trebuchet MS', Arial, sans-serif");

      // Position relationship and node elements
      simulation.on(`tick`, () => {
        link
          .attr(`x1`, d => d.source.x)
          .attr(`y1`, d => d.source.y)
          .attr(`x2`, d => d.target.x)
          .attr(`y2`, d => d.target.y);

        node
          .attr(`cx`, d => d.x)
          .attr(`cy`, d => d.y);

        label
          .attr(`x`, d => d.x)
          .attr(`y`, d => d.y);
      });

      // Handle node click-n-drag
      function drag(simulation) {
        return d3.drag()
          .on(`start`, event => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            event.subject.fx = event.subject.x;
            event.subject.fy = event.subject.y;
          })
          .on(`drag`, event => {
            event.subject.fx = event.x;
            event.subject.fy = event.y;
          })
          .on(`end`, event => {
            if (!event.active) simulation.alphaTarget(0);
            event.subject.fx = null;
            event.subject.fy = null;
          });
      }
    });
});

document.querySelector(`#cypher-query`).addEventListener(`keyup`, event => {
  if (event.key === `Enter`) {
    document.querySelector(`#query-btn`).click();
  }
});
