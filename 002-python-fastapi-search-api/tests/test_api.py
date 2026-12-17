import pytest


def search(client, q: str, **params) -> dict:
    response = client.get("/products/search", params={"q": q, **params})
    assert response.status_code == 200
    return response.json()


def names(page: dict) -> list[str]:
    return [item["name"] for item in page["items"]]


def test_matches_other_forms_of_a_word(client, add):
    add("Oak table")

    assert names(search(client, "tables")) == ["Oak table"]


def test_a_match_in_the_name_ranks_first(client, add):
    add("Wall shelf", "Goes well with a walnut desk")
    add("Walnut desk")

    assert names(search(client, "walnut")) == ["Walnut desk", "Wall shelf"]


def test_a_minus_sign_excludes_a_word(client, add):
    add("Oak table")
    add("Oak shelf")

    assert names(search(client, "oak -shelf")) == ["Oak table"]


def test_excluding_a_word_keeps_the_ranking(client, add):
    add("Wall shelf", "Goes well with a walnut desk")
    add("Walnut desk")

    assert names(search(client, "walnut -chair")) == ["Walnut desk", "Wall shelf"]


def test_pages_do_not_overlap_when_ranks_are_equal(client, add):
    ids = [add("Oak table") for _ in range(3)]

    first = search(client, "oak", limit=2)
    second = search(client, "oak", limit=2, offset=2)

    assert first["total"] == second["total"] == 3
    assert [item["id"] for item in first["items"] + second["items"]] == ids


@pytest.mark.parametrize("q", ["'); DROP TABLE products; --", '"unclosed quote', "& | !"])
def test_odd_input_is_just_text(client, add, q):
    add("Oak table")

    search(client, q)

    assert search(client, "oak")["total"] == 1


@pytest.mark.parametrize(
    "change",
    [
        {"name": "   "},
        {"price_cents": 0},
        {"price_cents": "1000"},
        {"discount": 50},
    ],
)
def test_rejects_an_invalid_product(client, change):
    payload = {"name": "Oak table", "description": "Solid", "price_cents": 1000}

    response = client.post("/products", json=payload | change)

    assert response.status_code == 422


@pytest.mark.parametrize("params", [{}, {"q": "a"}, {"q": "oak", "limit": 500}])
def test_rejects_invalid_search_parameters(client, params):
    assert client.get("/products/search", params=params).status_code == 422
