//INDEXES
CREATE INDEX book_id_index FOR (b:Book) ON (b.book_id);
CREATE INDEX tag_id_index FOR (t:Tag) ON (t.tag_id);
CREATE INDEX user_id_index FOR (u:User) ON (u.user_id);

// BOOKS
LOAD CSV WITH HEADERS FROM 'file:///clean_books.csv' AS row
MERGE (:Book {
  book_id: toInteger(row.book_id),
  title: row.title,
  average_rating: toFloat(row.average_rating)
});

// USERS
LOAD CSV WITH HEADERS FROM 'file:///clean_ratings.csv' AS row
MERGE (:User {user_id: toInteger(row.user_id)});

// TAGS
LOAD CSV WITH HEADERS FROM 'file:///clean_tags.csv' AS row
MERGE (:Tag {
  tag_id: toInteger(row.tag_id),
  name: row.tag_name
});

// AUTHORS
LOAD CSV WITH HEADERS FROM 'file:///clean_authors.csv' AS row
WITH row WHERE row.name IS NOT NULL AND row.name <> ""
MERGE (:Author {name: row.name});

// RATED
LOAD CSV WITH HEADERS FROM 'file:///clean_ratings.csv' AS row
MATCH (u:User {user_id: toInteger(row.user_id)})
MATCH (b:Book {book_id: toInteger(row.book_id)})
MERGE (u)-[:RATED {rating: toInteger(row.rating)}]->(b);

// WRITTEN_BY
LOAD CSV WITH HEADERS FROM 'file:///clean_book_authors.csv' AS row
MATCH (b:Book {book_id: toInteger(row.book_id)})
MATCH (a:Author)
WHERE toLower(trim(a.name)) = toLower(trim(row.author))
MERGE (b)-[:WRITTEN_BY]->(a);

// TAGGED_AS
LOAD CSV WITH HEADERS FROM 'file:///clean_book_tags.csv' AS row
WITH row WHERE row.goodreads_book_id IS NOT NULL AND row.tag_id IS NOT NULL
MATCH (b:Book {book_id: toInteger(row.goodreads_book_id)})
MATCH (t:Tag {tag_id: toInteger(row.tag_id)})
MERGE (b)-[:TAGGED_AS]->(t);
