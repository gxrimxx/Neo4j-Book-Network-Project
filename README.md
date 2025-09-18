# Neo4j Book Network Project

**1. Data Choice**  
I used the Goodreads Kaggle dataset: https://www.kaggle.com/datasets/zygmunt/goodbooks-10k because books are a fun topic to explore, and this dataset naturally fits a graph structure. Books in general are highly interconnected, with users, authors, ratings, and tags, making it perfect for building a meaningful Neo4j application. It’s also large enough with tens of thousands of records which is perfect for exploring many different queries.

**2. Process**  
I first used a Python script to clean the csv files I downloaded from kaggle:

- In `books.csv`, I only kept the: `book_id`, `title`, `authors`, and `average_rating` columns.  
- I also split the authors mentioned in books.csv into another csv file called `clean_authors.csv` with only the unique authors.  
- In `ratings.csv`, I only included ratings from users who rated at least 10 books  
- In `tags.csv`, I only kept `tag_id` and `tag_name` columns.
- - In `book_tags.csv` I only kept book-tag relationships if they were used more than 10 times  
- For `authors.csv`, I had to resolve issues with co-authors. Originally, Neo4j wouldn't display co-authors correctly, so I wrote code to split multiple authors into separate rows. So there is a separate csv called `clean_book_authors.csv` for this.  

I ran into some issues while loading:  
- Matching `book_id` between different files (especially `goodreads_book_id` vs `book_id`)  
- Some relationships didn’t create because of ID mismatches, so I had to rebuild the nodes using consistent IDs  
- I added indexes to improve performance while loading large data

**3. Volume**
```cypher
MATCH (x) RETURN count(x) AS NumNodes;

MATCH ()-[r]->() RETURN count(r) AS NumRelationships;
```

![Volume Query Screenshot](public/assets/media/volume_query.png)

**4. Variety**

**QUERY1: To find most active users and books they have rated**
```cypher
MATCH (u:User)-[:RATED]->(b:Book)
WITH u, count(b) AS booksRated
ORDER BY booksRated DESC
LIMIT 10
MATCH (u)-[:RATED]->(b)
RETURN u, b
LIMIT 100;
```
This query counts how many books each user has rated, then picks the top 10 users and returns the users and books they have rated.

![Query 1 Screenshot](public/assets/media/query1_active_users.png)

---

**QUERY2: To find co-authors and books they have worked on.**
```cypher
MATCH (a1:Author)<-[:WRITTEN_BY]-(b:Book)-[:WRITTEN_BY]->(a2:Author)
WHERE a1 <> a2
RETURN a1, a2, b
ORDER BY a1.name, a2.name
LIMIT 50;
```

This query finds books connected to two different authors and returns the authors and the share books.

![Query 2 Screenshot](public/assets/media/query2_coauthors.png)

---

**QUERY3: find users who liked the same books**
```cypher
MATCH (u1:User)-[r1:RATED]->(b:Book)<-[r2:RATED]-(u2:User)
WHERE u1 <> u2 AND r1.rating >= 4 AND r2.rating >= 4
RETURN u1, u2, b
LIMIT 50;
```

This query compares users and checks whether they liked the same book (if they rated it 4 or 5) and then returns the books and the users.

![Query 3 Screenshot](public/assets/media/query3_similar_users.png)

---

**QUERY4: Books tagged with “Philosophy”**
```cypher
MATCH (b:Book)-[:TAGGED_AS]->(t:Tag)
WHERE toLower(t.name) CONTAINS "philosophy"
RETURN b, t
LIMIT 100;
```

This query returns books that mention philosophy in the tags.

![Query 4 Screenshot](public/assets/media/query4_philosophy.png)

---

**QUERY5: find fantasy books with high ratings**
```cypher
MATCH (b:Book)-[:TAGGED_AS]->(t:Tag)
WHERE toLower(t.name) CONTAINS "fantasy" AND b.average_rating >= 4.0
RETURN b, t
LIMIT 50;
```

This query filters tags that contain “fantasy” and has a good rating and returns them.

![Query 5 Screenshot](public/assets/media/query5_fantasy.png)

---

**5. Bells and Whistles**  
Extra features I added:

- **Drag and Zoom**: I enabled zooming and dragging to help view larger graph layouts.Most times graphs would go sideways and adjusting the force did not help, so I added drag and zoom so users can see all the results.  
- **Dropdown of pre-set queries**:Added a dropdown option with pre-set queries, so user does not have type out the cypher queries.
- **Node Colors with Legend**: I set a different color for each node type, and included a fixed legend on the bottom for users to refer.  
- **Hover Feature**: I added a hover detail on each node for more information. For example, if you hover over a books node, you can see it's title, author and rating.  
- **Labels**: I shortened long book labels to avoid overlapping and clutter.  
- **Meaningful Queries**: I spent time creating queries that would be insightful and fun. For example, I created a query to find the most common tags in the dataset. At first, it returned results like "to-read" or "books-I-own", which I tried to filter out because they didn’t feel insightful. But those tags reflect real user behavior as well, and are part of how people interact with books. So I ended up keeping them instead of filtering only based on genres or genric tags.  
- **Indexing**: I used indexes to improve loading and querying speed.  
- **Loaded Ton of Data**: I loaded tens of thousands of nodes and relationships.  

I’m proud of how complete, clean, and visually interactive the project feels. I put a lot of effort into making sure it works well, loads quickly, and provides meaningful insights.
